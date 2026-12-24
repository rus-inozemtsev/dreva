/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBFactory/open
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/versionchange_event
 */

/** Name of the database. */
const NAME = "dreva";

/** Number that grows together with the set of the stores. */
const VERSION = 1;

/**
 * Stores of the database.
 *
 * - `files`, `contents` and `folders` keep the notes of the browser storage by their compared paths
 * - `vaults` keeps the known places with notes
 * - `records` keeps the state of the synchronization of each note
 */
type StoreName = "files" | "contents" | "folders" | "vaults" | "records";

/** Open database. */
let opened: Promise<IDBDatabase> | null = null;

/** Creates the stores in a new database. */
function createStores(database: IDBDatabase): void {
  database.createObjectStore("files", { keyPath: "key" });
  database.createObjectStore("contents");
  database.createObjectStore("folders", { keyPath: "key" });
  database.createObjectStore("vaults", { keyPath: "id" });
  database.createObjectStore("records", { keyPath: ["vault", "id"] });
}

/**
 * Opens the database.
 *
 * - creates the stores at the first start
 * - closes the database when another tab upgrades or deletes it
 */
function open(): Promise<IDBDatabase> {
  opened ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(NAME, VERSION);
    request.onupgradeneeded = () => createStores(request.result);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const forget = () => {
        opened = null;
      };
      database.onclose = forget;
      database.onversionchange = () => {
        database.close();
        forget();
      };
      resolve(database);
    };
  }).catch((error: unknown) => {
    opened = null;
    throw error;
  });
  return opened;
}

/** Returns the result of a request. */
export function ask<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Runs an action in one transaction.
 *
 * - gives the action a function that returns a store
 * - undoes all changes if the action fails
 * - returns the result after the changes are saved
 */
export async function transact<T>(
  names: StoreName[],
  mode: "readonly" | "readwrite",
  action: (store: (name: StoreName) => IDBObjectStore) => Promise<T>,
): Promise<T> {
  const database = await open();
  const transaction = database.transaction(names, mode);
  const finished = new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
  try {
    const result = await action((name) => transaction.objectStore(name));
    await finished;
    return result;
  } catch (error) {
    finished.catch(() => undefined);
    try {
      transaction.abort();
    } catch {
      // The transaction has already ended.
    }
    throw error;
  }
}

/** Deletes the database with all notes of the browser. */
export async function eraseDatabase(): Promise<void> {
  (await opened)?.close();
  opened = null;
  await ask(indexedDB.deleteDatabase(NAME));
}
