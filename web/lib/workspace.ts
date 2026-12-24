/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import type { AppMessages } from "@/lib/app-messages";
import type { NoteStore } from "@/lib/note-store";
import { revealItem } from "@/lib/open-folders";
import { isTable } from "@/lib/paths";
import { finishRemoval } from "@/lib/removal";
import {
  allContents,
  NO_CONTENTS,
  notice,
  openFile,
  type Question,
  question,
  searchText,
  selectedFolder,
  stage,
} from "@/lib/state";
import { errorText } from "@/lib/texts";

/** Open storage. */
export interface Workspace {
  /** Identifier under which the open file is remembered. */
  id: string;
  notes: NoteStore;
  /** Shows the path of the open file outside the page. A new entry of the history lets the user return. */
  onShowPath?: (path: string | null, isNew: boolean) => void;
}

/** Start of the key under which the open file of a storage is stored. */
const FILE_KEY = "note:";

/** Pause after which several changes of the files are shown together, in milliseconds. */
const REFRESH_DELAY = 50;

/** Storage with which the page works. */
let workspace: Workspace | null = null;

/** Texts of the page. */
let pageTexts: AppMessages | null = null;

/** Number of the latest opening of a file. */
let latestOpening = 0;

/** Timer of the next update of the list. */
let refreshTimer: ReturnType<typeof setTimeout> | undefined;

/** Returns the open storage. */
function currentWorkspace(): Workspace {
  if (!workspace) {
    throw new Error("No storage is open");
  }
  return workspace;
}

/** Returns the open notes, or null if no storage is open. */
export function openNotes(): NoteStore | null {
  return workspace?.notes ?? null;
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
  notes.files.invalidate();
  const contents = await notes.files.list();
  if (workspace?.notes === notes) {
    allContents.set(contents);
    const folder = selectedFolder.get();
    if (folder && !contents.folders.some(({ id }) => id === folder)) {
      selectedFolder.set(null);
    }
    await notes.checkAll();
  }
}

/** Updates the list after a pause. */
export function scheduleRefresh(): void {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(
    () => void refresh().catch(showError),
    REFRESH_DELAY,
  );
}

/** Stores the open file, so that the next visit starts with it. */
function rememberFile(path: string | null): void {
  const key = `${FILE_KEY}${currentWorkspace().id}`;
  if (path === null) {
    localStorage.removeItem(key);
  } else {
    localStorage.setItem(key, path);
  }
}

/** Returns the file that was open during the previous visit. */
export function rememberedFile(): string | null {
  return localStorage.getItem(`${FILE_KEY}${currentWorkspace().id}`);
}

/** Shows the path of the open file outside the page, remembers it and opens the folders around it. */
function followFile(path: string | null, isNew: boolean): void {
  currentWorkspace().onShowPath?.(path, isNew);
  rememberFile(path);
  if (path !== null) {
    revealItem(path);
  }
}

/** Gives the open file its new path. */
export function moveOpenFile(path: string): void {
  const file = openFile.get();
  if (file) {
    openFile.set({ ...file, path });
    followFile(path, false);
  }
}

/**
 * Opens a file instead of the current one, or closes the current one.
 *
 * - ignores the file if another one was opened later
 * - saves and closes the previous note
 * - shows the path outside the page, as a new entry of the history if it is asked to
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
  followFile(path, isNew);
}

/** Opens a file and shows an error if it cannot be opened. */
export function open(path: string | null, isNew = true): Promise<void> {
  return run(() => showFile(path, isNew));
}

/** Starts the work with a storage. */
export function setWorkspace(next: Workspace): void {
  workspace = next;
}

/**
 * Ends the work with the open storage.
 *
 * - finishes the deletion that can be undone and saves the notes
 * - runs the given action before the notes are forgotten
 * - keeps the storage open if the action fails
 */
export async function leaveWorkspace(
  onSaved?: () => Promise<void>,
): Promise<void> {
  if (!workspace) {
    return;
  }
  const { notes } = workspace;
  stage.set("loading");
  try {
    await finishRemoval();
    await notes.saveAll();
    clearTimeout(refreshTimer);
    await onSaved?.();
  } catch (error) {
    stage.set("ready");
    throw error;
  }
  notes.forgetAll();
  workspace = null;
  openFile.set(null);
  allContents.set(NO_CONTENTS);
  selectedFolder.set(null);
  searchText.set("");
}
