/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/isSameEntry
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/requestPermission
 */
import { createStore } from "@/lib/store";
import { BrowserStorage } from "@/lib/vault/browser-storage";
import { ask, transact } from "@/lib/vault/database";
import { FolderStorage } from "@/lib/vault/folder-storage";
import type { Storage } from "@/lib/vault/storage";

/** Identifier of the storage inside the browser. */
const BROWSER = "browser";

/** Access that the work with a folder needs. */
const ACCESS = { mode: "readwrite" } as const;

/** Place with notes: the storage of the browser or an opened folder of the computer. */
export interface Place {
  id: string;
  /** Opened folder. The storage of the browser has none. */
  handle?: FileSystemDirectoryHandle;
  /** User with whose account the notes are synchronized. */
  userId: string | null;
  /** Time of the latest successful synchronization in milliseconds. */
  syncedAt: number | null;
  /** False if the user has not turned the synchronization on. */
  isSynced: boolean;
}

/** Open storage. */
export const openPlace = createStore<Place | null>(null);

/** Returns a known place. */
async function findPlace(id: string): Promise<Place | undefined> {
  return transact(["vaults"], "readonly", (stores) =>
    ask<Place | undefined>(stores("vaults").get(id)),
  );
}

/** Saves a place. */
async function savePlace(place: Place): Promise<Place> {
  await transact(["vaults"], "readwrite", (stores) =>
    ask(stores("vaults").put(place)),
  );
  return place;
}

/** Changes the saved data of a place and returns them. */
export function updatePlace(
  id: string,
  changes: Partial<Place>,
): Promise<Place> {
  return transact(["vaults"], "readwrite", async (stores) => {
    const place = { ...(await ask(stores("vaults").get(id))), ...changes, id };
    await ask(stores("vaults").put(place));
    return place;
  });
}

/** Returns the storage of the browser. Creates its record at the first start. */
export async function browserPlace(): Promise<Place> {
  return (
    (await findPlace(BROWSER)) ??
    savePlace({ id: BROWSER, userId: null, syncedAt: null, isSynced: true })
  );
}

/** Returns the opened folders. */
export async function folderPlaces(): Promise<Place[]> {
  const places = await transact(["vaults"], "readonly", (stores) =>
    ask<Place[]>(stores("vaults").getAll()),
  );
  return places.filter(({ handle }) => handle !== undefined);
}

/** Returns true if the browser can open folders of the computer. */
export function canOpenFolders(): boolean {
  return typeof window.showDirectoryPicker === "function";
}

/**
 * Asks the user for a folder.
 *
 * - returns null if the user closes the window
 * - returns the same place for a folder that was opened before
 */
export async function chooseFolder(): Promise<Place | null> {
  let handle: FileSystemDirectoryHandle | undefined;
  try {
    handle = await window.showDirectoryPicker?.({ ...ACCESS, id: "notes" });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return null;
    }
    throw error;
  }
  if (!handle) {
    return null;
  }
  for (const place of await folderPlaces()) {
    if (await place.handle?.isSameEntry(handle)) {
      return place;
    }
  }
  const id = crypto.randomUUID();
  return savePlace({
    id,
    handle,
    userId: null,
    syncedAt: null,
    isSynced: false,
  });
}

/** Returns true if the page may read and change the files of a place. */
export async function hasAccess({ handle }: Place): Promise<boolean> {
  const state = await handle?.queryPermission?.(ACCESS);
  return state === undefined || state === "granted";
}

/** Asks the user for the access to the folder of a place. */
export async function requestAccess({ handle }: Place): Promise<boolean> {
  return (await handle?.requestPermission?.(ACCESS)) === "granted";
}

/** Creates the storage of a place. */
export function createStorage({ handle }: Place): Storage {
  return handle ? new FolderStorage(handle) : new BrowserStorage();
}
