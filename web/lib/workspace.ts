/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { account } from "@/lib/account";
import { writeAddress } from "@/lib/address";
import type { AppMessages } from "@/lib/app-messages";
import { NoteStore } from "@/lib/note-store";
import { revealItem } from "@/lib/open-folders";
import { isTable } from "@/lib/paths";
import {
  browserPlace,
  createStorage,
  folderPlaces,
  hasAccess,
  type Place,
  updatePlace,
} from "@/lib/places";
import { finishRemoval } from "@/lib/removal";
import {
  allContents,
  NO_CONTENTS,
  notice,
  openFile,
  openPlace,
  type Question,
  question,
  searchText,
  selectedFolder,
  stage,
} from "@/lib/state";
import { DatabaseStore } from "@/lib/sync/store";
import { syncedAt, Syncer } from "@/lib/sync/syncer";
import { errorText } from "@/lib/texts";
import { Vault } from "@/lib/vault/vault";

/** Key under which the identifier of the open storage is stored. */
const PLACE_KEY = "place";

/** Start of the key under which the open file of a storage is stored. */
const FILE_KEY = "note:";

/** Pause after which several changes of the files are shown together, in milliseconds. */
const REFRESH_DELAY = 50;

/** Storage with which the page works. */
interface Workspace {
  place: Place;
  notes: NoteStore;
  syncer: Syncer | null;
  /** Stops the watch of the files. */
  stopWatch: () => void;
}

/** Open storage. */
let workspace: Workspace | null = null;

/** Texts of the page. */
let pageTexts: AppMessages | null = null;

/** Number of the latest opening of a file. */
let latestOpening = 0;

/** Timer of the next update of the list. */
let refreshTimer: ReturnType<typeof setTimeout> | undefined;

/** Returns the open storage. */
export function currentWorkspace(): Workspace {
  if (!workspace) {
    throw new Error("No storage is open");
  }
  return workspace;
}

/** Returns the open notes. */
export function currentNotes(): NoteStore {
  return currentWorkspace().notes;
}

/** Sets the texts for the names of new files and for the messages. */
export function setTexts(texts: AppMessages): void {
  pageTexts = texts;
}

/** Returns the texts of the page. */
export function getTexts(): AppMessages {
  if (!pageTexts) {
    throw new Error("The texts are not set");
  }
  return pageTexts;
}

/** Shows an error over the notes. */
export function showError(error: unknown): void {
  notice.set({ text: errorText(getTexts(), error), isError: true });
}

/** Runs an action and shows its error. */
export async function run(action: () => Promise<unknown>): Promise<void> {
  notice.set(null);
  try {
    await action();
  } catch (error) {
    showError(error);
  }
}

/** Asks the user a question. The answer is null if the user cancels the action. */
export function askUser(
  options: Omit<Question, "onAnswer">,
): Promise<boolean | null> {
  return new Promise((resolve) => {
    question.set({
      ...options,
      onAnswer: (answer) => {
        question.set(null);
        resolve(answer);
      },
    });
  });
}

/** Loads the list of the files and compares the open notes with their files. */
export async function refresh(): Promise<void> {
  const { notes } = currentWorkspace();
  notes.vault.invalidate();
  const contents = await notes.vault.list();
  if (workspace?.notes === notes) {
    allContents.set(contents);
    await notes.checkAll();
  }
}

/** Updates the list after a pause. */
function scheduleRefresh(): void {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(
    () => void refresh().catch(showError),
    REFRESH_DELAY,
  );
}

/** Stores the open file, so that the next visit starts with it. */
export function rememberFile(path: string | null): void {
  const key = `${FILE_KEY}${currentWorkspace().place.id}`;
  if (path === null) {
    localStorage.removeItem(key);
  } else {
    localStorage.setItem(key, path);
  }
}

/** Returns the file that was open during the previous visit. */
export function rememberedFile(): string | null {
  return localStorage.getItem(`${FILE_KEY}${currentWorkspace().place.id}`);
}

/**
 * Opens a file instead of the current one, or closes the current one.
 *
 * - ignores the file if another one was opened later
 * - saves and closes the previous note
 * - writes the path into the address, as a new entry of the history if it is asked to
 */
export async function showFile(
  path: string | null,
  isNew = true,
): Promise<void> {
  latestOpening += 1;
  const opening = latestOpening;
  const { notes } = currentWorkspace();
  const session =
    path === null || isTable(path) ? null : await notes.open(path);
  if (opening !== latestOpening) {
    return;
  }
  const previous = openFile.get()?.session;
  if (previous && previous !== session) {
    void notes.close(previous);
  }
  openFile.set(path === null ? null : { path, session });
  writeAddress(path, isNew);
  rememberFile(path);
  if (path !== null) {
    revealItem(path);
  }
}

/** Opens a file and shows an error if it cannot be opened. */
export function open(path: string | null, isNew = true): Promise<void> {
  return run(() => showFile(path, isNew));
}

/** Closes the open storage and saves its notes. */
export async function closeWorkspace(): Promise<void> {
  if (!workspace) {
    return;
  }
  const { notes, syncer, stopWatch } = workspace;
  stage.set("loading");
  await finishRemoval();
  await notes.saveAll();
  stopWatch();
  await syncer?.stop();
  notes.forgetAll();
  workspace = null;
  openFile.set(null);
  allContents.set(NO_CONTENTS);
  selectedFolder.set(null);
  searchText.set("");
}

/** Starts the synchronization of the open storage if it is turned on. */
function startSync(): void {
  const current = currentWorkspace();
  if (!current.syncer && current.place.isSynced && account.get()) {
    current.syncer = new Syncer(current.place.id, current.notes);
    current.syncer.start();
  }
}

/**
 * Turns the synchronization of the open storage on or off.
 *
 * - forgets the previous synchronization if it was made with another account
 */
export async function setSync(isOn: boolean): Promise<void> {
  const current = currentWorkspace();
  await current.syncer?.stop();
  current.syncer = null;
  const user = account.get();
  let place = await updatePlace(current.place.id, { isSynced: isOn });
  if (isOn && user && place.userId !== user.id) {
    await new DatabaseStore(place.id).reset(null);
    place = await updatePlace(place.id, { syncedAt: null });
    syncedAt.set(null);
  }
  current.place = place;
  openPlace.set(place);
  startSync();
}

/**
 * Opens a storage.
 *
 * - closes the previous one
 * - stops at a storage of another account and at a folder without access
 * - shows the files and starts the synchronization
 */
export async function openStorage(place: Place): Promise<void> {
  stage.set("loading");
  await closeWorkspace();
  localStorage.setItem(PLACE_KEY, place.id);
  openPlace.set(place);
  syncedAt.set(place.syncedAt);
  const user = account.get();
  if (!place.handle && place.userId && user && user.id !== place.userId) {
    stage.set("foreign");
    return;
  }
  if (!(await hasAccess(place))) {
    stage.set("locked");
    return;
  }
  const vault = new Vault(createStorage(place));
  const stopStorage = vault.storage.watch(() => {
    vault.invalidate();
    scheduleRefresh();
  });
  const stopVault = vault.subscribe(scheduleRefresh);
  workspace = {
    place,
    notes: new NoteStore(vault),
    syncer: null,
    stopWatch: () => {
      stopStorage();
      stopVault();
      clearTimeout(refreshTimer);
    },
  };
  await refresh();
  stage.set("ready");
  startSync();
}

/** Returns the storage that was open during the previous visit, or the storage of the browser. */
export async function previousPlace(): Promise<Place> {
  const id = localStorage.getItem(PLACE_KEY);
  const folders = await folderPlaces();
  return folders.find((place) => place.id === id) ?? browserPlace();
}
