/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBObjectStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBKeyRange/bound_static
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel
 */
import { AppError } from "@/lib/app-error";
import { fileName, folderOf, joinPath, movedPath } from "@/lib/paths";
import { ask, transact } from "@/lib/vault/database";
import type {
  FileContent,
  Listing,
  Storage,
  StoredFile,
  StoredText,
} from "@/lib/vault/storage";
import { fold, hash } from "@/lib/vault/text";

/** Name of the channel through which tabs report changes. */
const CHANNEL = "dreva-files";

/** File in the database. */
interface FileEntry extends StoredFile {
  /** Compared path. */
  key: string;
  /** Hash of a text. Absent for a picture. */
  version?: string;
}

/** Folder in the database. */
interface FolderEntry {
  key: string;
  path: string;
}

/** Function that returns a store of the current transaction. */
type Stores = Parameters<Parameters<typeof transact>[2]>[0];

/** Stores with the notes. */
const STORES = ["files", "contents", "folders"] as const;

/** Returns the range of the keys inside a folder. */
function inside(key: string): IDBKeyRange {
  return IDBKeyRange.bound(`${key}/`, `${key}/\uffff`, false, true);
}

/** Fails if a file or a folder has the key. */
async function checkFree(stores: Stores, key: string): Promise<void> {
  const [file, folder] = await Promise.all([
    ask(stores("files").getKey(key)),
    ask(stores("folders").getKey(key)),
  ]);
  if (file !== undefined || folder !== undefined) {
    throw new AppError("exists");
  }
}

/**
 * Creates the missing folders of a path.
 *
 * - keeps the letter case of the existing folders
 * - fails if a file has the path of a folder
 * - returns the path with the names of the existing folders
 */
async function ensureFolder(
  stores: Stores,
  path: string | null,
): Promise<string | null> {
  if (path === null) {
    return null;
  }
  const key = fold(path);
  const known: FolderEntry | undefined = await ask(stores("folders").get(key));
  if (known) {
    return known.path;
  }
  if ((await ask(stores("files").getKey(key))) !== undefined) {
    throw new AppError("exists");
  }
  const parent = await ensureFolder(stores, folderOf(path));
  const entry: FolderEntry = { key, path: joinPath(parent, fileName(path)) };
  await ask(stores("folders").add(entry));
  return entry.path;
}

/** Returns the entry of a file. */
async function findFile(stores: Stores, path: string): Promise<FileEntry> {
  const entry: FileEntry | undefined = await ask(
    stores("files").get(fold(path)),
  );
  if (!entry) {
    throw new AppError("notFound");
  }
  return entry;
}

/** Moves the entries of a file and its contents to a new path. */
async function moveFile(
  stores: Stores,
  entry: FileEntry,
  path: string,
): Promise<void> {
  const key = fold(path);
  const content = await ask(stores("contents").get(entry.key));
  await ask(stores("files").delete(entry.key));
  await ask(stores("contents").delete(entry.key));
  await ask(stores("files").put({ ...entry, key, path }));
  await ask(stores("contents").put(content, key));
}

/** Files in the database of the browser. */
export class BrowserStorage implements Storage {
  #channel =
    typeof BroadcastChannel === "undefined"
      ? null
      : new BroadcastChannel(CHANNEL);

  /** Runs changes in one transaction and reports them to other tabs. */
  async #change<T>(action: (stores: Stores) => Promise<T>): Promise<T> {
    const result = await transact([...STORES], "readwrite", action);
    this.#channel?.postMessage(null);
    return result;
  }

  list(): Promise<Listing> {
    return transact(["files", "folders"], "readonly", async (stores) => {
      const [files, folders] = await Promise.all([
        ask<FileEntry[]>(stores("files").getAll()),
        ask<FolderEntry[]>(stores("folders").getAll()),
      ]);
      return { files, folders: folders.map(({ path }) => path) };
    });
  }

  readText(path: string): Promise<StoredText> {
    return transact(["files", "contents"], "readonly", async (stores) => {
      const { key, version } = await findFile(stores, path);
      if (version === undefined) {
        throw new AppError("notText");
      }
      return { text: await ask(stores("contents").get(key)), version };
    });
  }

  async readBlob(path: string): Promise<Blob> {
    const content = await transact(
      ["files", "contents"],
      "readonly",
      async (stores) => {
        const { key } = await findFile(stores, path);
        return ask<string | ArrayBuffer>(stores("contents").get(key));
      },
    );
    return new Blob([content]);
  }

  /**
   * Creates a file.
   *
   * - prepares the contents before the transaction
   * - creates the missing folders
   * - fails if the path is taken
   */
  async create(path: string, content: FileContent): Promise<string> {
    const isText = typeof content === "string";
    const value = isText ? content : await content.arrayBuffer();
    const size = new Blob([value]).size;
    const version = isText ? await hash(content) : undefined;
    const now = Date.now();
    return this.#change(async (stores) => {
      const key = fold(path);
      await checkFree(stores, key);
      const folder = await ensureFolder(stores, folderOf(path));
      const entry: FileEntry = {
        key,
        path: joinPath(folder, fileName(path)),
        modified: now,
        created: now,
        size,
        version,
      };
      await ask(stores("files").add(entry));
      await ask(stores("contents").put(value, key));
      return entry.path;
    });
  }

  async replace(path: string, text: string, version: string): Promise<string> {
    const next = await hash(text);
    const { size } = new Blob([text]);
    await this.#change(async (stores) => {
      const entry = await findFile(stores, path);
      if (entry.version !== version) {
        throw new AppError("changed");
      }
      await ask(
        stores("files").put({
          ...entry,
          size,
          modified: Math.max(Date.now(), entry.modified + 1),
          version: next,
        }),
      );
      await ask(stores("contents").put(text, entry.key));
    });
    return next;
  }

  createFolder(path: string): Promise<string> {
    return this.#change(async (stores) => {
      await checkFree(stores, fold(path));
      return (await ensureFolder(stores, path)) ?? path;
    });
  }

  /**
   * Moves a file or a folder.
   *
   * - allows a change of the letter case only
   * - fails if another item has the new path
   * - moves everything inside a folder
   */
  move(from: string, to: string): Promise<string> {
    return this.#change(async (stores) => {
      const [oldKey, newKey] = [fold(from), fold(to)];
      const file: FileEntry | undefined = await ask(
        stores("files").get(oldKey),
      );
      const folder: FolderEntry | undefined = await ask(
        stores("folders").get(oldKey),
      );
      const item = file ?? folder;
      if (!item) {
        throw new AppError("notFound");
      }
      if (newKey.startsWith(`${oldKey}/`)) {
        throw new AppError("invalidName");
      }
      if (newKey !== oldKey) {
        await checkFree(stores, newKey);
      }
      const parent = await ensureFolder(stores, folderOf(to));
      const target = joinPath(parent, fileName(to));
      if (file) {
        await moveFile(stores, file, target);
        return target;
      }
      const range = inside(oldKey);
      const files: FileEntry[] = await ask(stores("files").getAll(range));
      const folders: FolderEntry[] = await ask(stores("folders").getAll(range));
      for (const entry of [{ key: oldKey, path: item.path }, ...folders]) {
        const path = movedPath(entry.path, item.path, target);
        await ask(stores("folders").delete(entry.key));
        await ask(stores("folders").put({ key: fold(path), path }));
      }
      for (const entry of files) {
        await moveFile(stores, entry, movedPath(entry.path, item.path, target));
      }
      return target;
    });
  }

  remove(path: string): Promise<void> {
    return this.#change(async (stores) => {
      const key = fold(path);
      for (const name of STORES) {
        await ask(stores(name).delete(key));
        await ask(stores(name).delete(inside(key)));
      }
    });
  }

  removeEmptyFolder(path: string): Promise<boolean> {
    return this.#change(async (stores) => {
      const range = inside(fold(path));
      const [files, folders] = await Promise.all([
        ask(stores("files").count(range)),
        ask(stores("folders").count(range)),
      ]);
      if (files + folders > 0) {
        return false;
      }
      await ask(stores("folders").delete(fold(path)));
      return true;
    });
  }

  watch(onChange: () => void): () => void {
    this.#channel?.addEventListener("message", onChange);
    return () => this.#channel?.removeEventListener("message", onChange);
  }
}
