/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { account } from "@/lib/account";
import { writeAddress } from "@/lib/address";
import { NoteStore } from "@/lib/note-store";
import {
  browserPlace,
  createStorage,
  folderPlaces,
  hasAccess,
  openPlace,
  type Place,
  updatePlace,
} from "@/lib/places";
import { stage } from "@/lib/state";
import { DatabaseStore } from "@/lib/sync/store";
import { syncedAt, Syncer } from "@/lib/sync/syncer";
import { Vault } from "@/lib/vault/vault";
import {
  leaveWorkspace,
  refresh,
  scheduleRefresh,
  setWorkspace,
} from "@/lib/workspace";

/** Key under which the identifier of the open storage is stored. */
const PLACE_KEY = "place";

/** Open storage of the browser or folder with its synchronization. */
interface OpenStorage {
  place: Place;
  vault: Vault;
  notes: NoteStore;
  syncer: Syncer | null;
  /** Stops the watch of the files. */
  stopWatch: () => void;
}

/** Storage with which the page works. */
let storage: OpenStorage | null = null;

/** Returns the open storage. */
export function currentStorage(): OpenStorage {
  if (!storage) {
    throw new Error("No storage is open");
  }
  return storage;
}

/** Closes the open storage and saves its notes. */
export async function closeStorage(): Promise<void> {
  const current = storage;
  await leaveWorkspace(async () => {
    current?.stopWatch();
    await current?.syncer?.stop();
  });
  storage = null;
}

/** Starts the synchronization of the open storage if it is turned on. */
function startSync(): void {
  const current = currentStorage();
  if (!current.syncer && current.place.isSynced && account.get()) {
    current.syncer = new Syncer(current.place.id, current.vault, current.notes);
    current.syncer.start();
  }
}

/**
 * Turns the synchronization of the open storage on or off.
 *
 * - forgets the previous synchronization if it was made with another account
 */
export async function setSync(isOn: boolean): Promise<void> {
  const current = currentStorage();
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
  await closeStorage();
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
  const notes = new NoteStore(vault);
  storage = {
    place,
    vault,
    notes,
    syncer: null,
    stopWatch: () => {
      stopStorage();
      stopVault();
    },
  };
  setWorkspace({ id: place.id, notes, onShowPath: writeAddress });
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
