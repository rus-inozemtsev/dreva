import { AppError } from "@/lib/app-error";
import { folderOf, joinPath, movedPath } from "@/lib/paths";
import type { FileContent, Storage, StoredFile } from "@/lib/vault/storage";
import { fold, hash } from "@/lib/vault/text";

/** Files in the memory for tests. */
export class MemoryStorage implements Storage {
  /** Files by their compared paths. */
  files = new Map<string, { file: StoredFile; content: FileContent }>();
  folders = new Map<string, string>();
  #clock = 1;

  /** Writes a file without checks. */
  put(path: string, content: FileContent): void {
    this.#clock += 1;
    this.#addFolders(folderOf(path));
    this.files.set(fold(path), {
      content,
      file: {
        path,
        modified: this.#clock,
        created: this.#clock,
        size: new Blob([content]).size,
      },
    });
  }

  /** Returns the texts by their paths. */
  texts(): Record<string, FileContent> {
    return Object.fromEntries(
      [...this.files.values()]
        .map(({ file, content }) => [file.path, content] as const)
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    );
  }

  /** Returns true if a file or a folder has the path. */
  has(path: string): boolean {
    return this.files.has(fold(path)) || this.folders.has(fold(path));
  }

  #addFolders(path: string | null): void {
    if (path && !this.folders.has(fold(path))) {
      if (this.files.has(fold(path))) {
        throw new AppError("exists");
      }
      this.#addFolders(folderOf(path));
      this.folders.set(fold(path), path);
    }
  }

  #get(path: string) {
    const entry = this.files.get(fold(path));
    if (!entry) {
      throw new AppError("notFound");
    }
    return entry;
  }

  async list() {
    return {
      files: [...this.files.values()].map(({ file }) => file),
      folders: [...this.folders.values()],
    };
  }

  async readText(path: string) {
    const { content } = this.#get(path);
    if (typeof content !== "string") {
      throw new AppError("notText");
    }
    return { text: content, version: await hash(content) };
  }

  async readBlob(path: string) {
    return new Blob([this.#get(path).content]);
  }

  async create(path: string, content: FileContent) {
    if (this.has(path)) {
      throw new AppError("exists");
    }
    this.put(path, content);
    return path;
  }

  async replace(path: string, text: string, version: string) {
    if ((await this.readText(path)).version !== version) {
      throw new AppError("changed");
    }
    this.put(this.#get(path).file.path, text);
    return hash(text);
  }

  async createFolder(path: string) {
    if (this.has(path)) {
      throw new AppError("exists");
    }
    this.#addFolders(path);
    return path;
  }

  async move(from: string, to: string) {
    if (!this.has(from)) {
      throw new AppError("notFound");
    }
    if (this.has(to) && fold(from) !== fold(to)) {
      throw new AppError("exists");
    }
    const isInside = (path: string) =>
      fold(path) === fold(from) || fold(path).startsWith(`${fold(from)}/`);
    const files = [...this.files.values()].filter(({ file }) =>
      isInside(file.path),
    );
    const folders = [...this.folders.values()].filter(isInside);
    await this.remove(from);
    for (const folder of folders) {
      this.#addFolders(movedPath(folder, from, to));
    }
    for (const { file, content } of files) {
      this.put(movedPath(file.path, from, to), content);
    }
    return joinPath(folderOf(to), to.split("/").at(-1) ?? "");
  }

  async remove(path: string) {
    for (const items of [this.files, this.folders]) {
      for (const key of items.keys()) {
        if (key === fold(path) || key.startsWith(`${fold(path)}/`)) {
          items.delete(key);
        }
      }
    }
  }

  async removeEmptyFolder(path: string) {
    const prefix = `${fold(path)}/`;
    const keys = [...this.files.keys(), ...this.folders.keys()];
    return (
      !keys.some((key) => key.startsWith(prefix)) &&
      this.folders.delete(fold(path))
    );
  }

  watch() {
    return () => undefined;
  }
}
