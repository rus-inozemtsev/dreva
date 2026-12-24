/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemDirectoryHandle
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/createWritable
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FileSystemObserver
 */
import { AppError, codeOf } from "@/lib/app-error";
import { fileName, folderOf, joinPath } from "@/lib/paths";
import type {
  FileContent,
  Listing,
  Storage,
  StoredText,
} from "@/lib/vault/storage";
import { decode, fold, hash } from "@/lib/vault/text";

/** Hidden folder to which deleted items move. */
const TRASH = ".trash";

/** Largest size of a text in bytes. */
const MAX_SIZE = 10 * 1024 * 1024;

/** Writes the contents of a file. The file changes only after all contents are written. */
async function write(
  file: FileSystemFileHandle,
  content: FileContent,
): Promise<void> {
  const stream = await file.createWritable();
  try {
    await stream.write(content);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => undefined);
    throw error;
  }
}

/** Runs an action and returns null if the item does not exist. */
async function orNull<T>(action: Promise<T>): Promise<T | null> {
  try {
    return await action;
  } catch (error) {
    const code = codeOf(error);
    if (code === "notFound" || code === "exists") {
      return null;
    }
    throw error;
  }
}

/** Files in a folder of the computer that the user has opened. */
export class FolderStorage implements Storage {
  #root: FileSystemDirectoryHandle;

  constructor(root: FileSystemDirectoryHandle) {
    this.#root = root;
  }

  /** Returns a folder. Creates the missing folders if it is asked to. */
  async #folder(
    path: string | null,
    create = false,
  ): Promise<FileSystemDirectoryHandle> {
    let folder = this.#root;
    for (const name of path?.split("/") ?? []) {
      folder = await folder.getDirectoryHandle(name, { create });
    }
    return folder;
  }

  /** Returns a file. */
  async #file(path: string): Promise<FileSystemFileHandle> {
    const folder = await this.#folder(folderOf(path));
    return folder.getFileHandle(fileName(path));
  }

  /** Returns a file or a folder, or null if the path is free. */
  async #find(path: string): Promise<FileSystemHandle | null> {
    const parent = await orNull(this.#folder(folderOf(path)));
    if (!parent) {
      return null;
    }
    return (
      (await orNull<FileSystemHandle>(parent.getFileHandle(fileName(path)))) ??
      (await orNull(parent.getDirectoryHandle(fileName(path))))
    );
  }

  /** Adds the contents of a folder and its subfolders to the list. */
  async #collect(
    folder: FileSystemDirectoryHandle,
    parent: string | null,
    listing: Listing,
  ): Promise<void> {
    const tasks: Promise<void>[] = [];
    for await (const [name, handle] of folder.entries()) {
      if (name.startsWith(".")) {
        continue;
      }
      const path = joinPath(parent, name);
      if (handle.kind === "directory") {
        listing.folders.push(path);
        tasks.push(
          this.#collect(handle as FileSystemDirectoryHandle, path, listing),
        );
      } else {
        tasks.push(
          (async () => {
            const file = await orNull(
              (handle as FileSystemFileHandle).getFile(),
            );
            if (file) {
              const { lastModified: modified, size } = file;
              listing.files.push({ path, modified, created: modified, size });
            }
          })(),
        );
      }
    }
    await Promise.all(tasks);
  }

  async list(): Promise<Listing> {
    const listing: Listing = { folders: [], files: [] };
    await this.#collect(this.#root, null, listing);
    return listing;
  }

  async readText(path: string): Promise<StoredText> {
    const file = await this.readBlob(path);
    if (file.size > MAX_SIZE) {
      throw new AppError("notText");
    }
    const text = decode(await file.arrayBuffer());
    return { text, version: await hash(text) };
  }

  async readBlob(path: string): Promise<Blob> {
    return (await this.#file(path)).getFile();
  }

  async create(path: string, content: FileContent): Promise<string> {
    if (await this.#find(path)) {
      throw new AppError("exists");
    }
    const folder = await this.#folder(folderOf(path), true);
    const file = await folder.getFileHandle(fileName(path), { create: true });
    await write(file, content);
    return path;
  }

  async replace(path: string, text: string, version: string): Promise<string> {
    if ((await this.readText(path)).version !== version) {
      throw new AppError("changed");
    }
    await write(await this.#file(path), text);
    return hash(text);
  }

  async createFolder(path: string): Promise<string> {
    if (await this.#find(path)) {
      throw new AppError("exists");
    }
    await this.#folder(path, true);
    return path;
  }

  /**
   * Moves a file.
   *
   * - uses the move of the browser if it exists
   * - otherwise copies the file and removes the original
   */
  async #moveFile(file: FileSystemFileHandle, to: string): Promise<void> {
    const folder = await this.#folder(folderOf(to), true);
    if (file.move) {
      await file.move(folder, fileName(to));
      return;
    }
    const copy = await folder.getFileHandle(fileName(to), { create: true });
    await write(copy, await file.getFile());
  }

  /** Copies a folder with all its files, hidden ones included. */
  async #copyFolder(
    source: FileSystemDirectoryHandle,
    to: string,
  ): Promise<void> {
    const target = await this.#folder(to, true);
    for await (const [name, handle] of source.entries()) {
      if (handle.kind === "directory") {
        await this.#copyFolder(
          handle as FileSystemDirectoryHandle,
          joinPath(to, name),
        );
      } else {
        const copy = await target.getFileHandle(name, { create: true });
        await write(copy, await (handle as FileSystemFileHandle).getFile());
      }
    }
  }

  /**
   * Moves a file or a folder.
   *
   * - goes through a temporary name if only the letter case changes
   * - removes the original folder only after everything is copied
   */
  async move(from: string, to: string): Promise<string> {
    const item = await this.#find(from);
    if (!item) {
      throw new AppError("notFound");
    }
    if (from === to) {
      return to;
    }
    if (to.startsWith(`${from}/`)) {
      throw new AppError("invalidName");
    }
    const taken = await this.#find(to);
    if (taken) {
      if (fold(from) !== fold(to) || !(await item.isSameEntry(taken))) {
        throw new AppError("exists");
      }
      const middle = joinPath(
        folderOf(to),
        `${crypto.randomUUID()} ${fileName(to)}`,
      );
      await this.move(from, middle);
      return this.move(middle, to);
    }
    if (item.kind === "directory") {
      await this.#copyFolder(item as FileSystemDirectoryHandle, to);
    } else {
      await this.#moveFile(item as FileSystemFileHandle, to);
    }
    const parent = await this.#folder(folderOf(from));
    await orNull(parent.removeEntry(fileName(from), { recursive: true }));
    return to;
  }

  /** Moves an item to the hidden folder with deleted items. */
  async remove(path: string): Promise<void> {
    if (await this.#find(path)) {
      const time = new Date().toISOString().replace(/[:.]/g, "-");
      await this.move(path, `${TRASH}/${time}/${fileName(path)}`);
    }
  }

  async removeEmptyFolder(path: string): Promise<boolean> {
    try {
      const parent = await this.#folder(folderOf(path));
      await parent.removeEntry(fileName(path));
      return true;
    } catch {
      return false;
    }
  }

  watch(onChange: () => void): () => void {
    const Observer = window.FileSystemObserver;
    if (!Observer) {
      return () => undefined;
    }
    const observer = new Observer(onChange);
    observer.observe(this.#root, { recursive: true }).catch(() => undefined);
    return () => observer.disconnect();
  }
}
