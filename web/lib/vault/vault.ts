/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
 */
import { AppError, codeOf } from "@/lib/app-error";
import {
  fileName,
  folderOf,
  isTable,
  joinPath,
  movedPath,
  withTitle,
} from "@/lib/paths";
import type { KnownProperty, TableRows } from "@/lib/table-data";
import type { Contents, FoundNote } from "@/lib/types";
import {
  findLinks,
  isNote,
  LinkIndex,
  splitExtension,
  stripExtension,
  updateLinks,
} from "@/lib/vault/links";
import {
  type IndexedNote,
  listKnownProperties,
  type NoteData,
  queryNotes,
  readNoteData,
  type TableQuery,
} from "@/lib/vault/note-index";
import type { NoteFiles } from "@/lib/note-files";
import type {
  FileContent,
  Listing,
  Storage,
  StoredFile,
  StoredText,
} from "@/lib/vault/storage";
import { fold, hash, isCrlf } from "@/lib/vault/text";

/** Largest length of a name in bytes, with a reserve for the extension and a number. */
const MAX_NAME_LENGTH = 240;

/** Characters that a new name cannot have, because links or file systems use them. */
const RESERVED = /[[\]|#^/\\:\p{Cc}]/u;

/** Name of a picture that notes can show. */
const PICTURE = /\.(?:png|jpe?g|gif|webp|svg|avif|heic)$/i;

/** Types of the pictures whose contents do not reveal their type to the browser. */
const PICTURE_TYPES: Record<string, string> = { svg: "image/svg+xml" };

/** Returns true if a file is a picture that notes can show. */
export function isPicture(path: string): boolean {
  return PICTURE.test(path);
}

/** Number of characters around a found word in an excerpt. */
const EXCERPT_LENGTH = 80;

/** Largest number of search results. */
const MAX_RESULTS = 100;

/** Largest number of files that are read at the same time. */
const MAX_READS = 32;

/** Text of a note with the data that depend only on it. */
interface CachedNote extends StoredText {
  modified: number;
  size: number;
  /** Text in the form in which the search compares it. */
  folded?: string;
  /** Targets of the links. */
  targets?: string[];
  data?: NoteData;
}

/** Note with the text and its cached data. */
interface LoadedNote {
  file: StoredFile;
  cached: CachedNote;
}

/** Checks that a new name works as a file name and in links. */
function checkName(name: string): void {
  const isValid =
    name.trim() === name &&
    name !== "" &&
    !name.startsWith(".") &&
    new TextEncoder().encode(name).length <= MAX_NAME_LENGTH &&
    !RESERVED.test(name);
  if (!isValid) {
    throw new AppError("invalidName");
  }
}

/** Returns the path of a file, with a number after the first attempt. A path without an extension belongs to a note. */
function numbered(path: string, number: number): string {
  const [stem, extension] = splitExtension(path);
  return `${stem}${number === 1 ? "" : ` ${number}`}${extension}`;
}

/** Repeats an action with the next numbers while it fails because of a taken path. */
async function withNumber(
  action: (number: number) => Promise<string>,
): Promise<string> {
  for (let number = 1; ; number += 1) {
    try {
      return await action(number);
    } catch (error) {
      if (codeOf(error) !== "exists") {
        throw error;
      }
    }
  }
}

/** Builds an excerpt around the first found word. */
function buildExcerpt(text: string, words: string[]): string {
  const lines = text.split(/\r?\n/);
  const found = lines.find((line) => {
    const folded = fold(line);
    return words.some((word) => folded.includes(word));
  });
  const line = (found ?? lines.find((item) => item.trim()) ?? "").trim();
  const folded = fold(line);
  const positions = words
    .map((word) => folded.indexOf(word))
    .filter((position) => position !== -1);
  const position = positions.length > 0 ? Math.min(...positions) : 0;
  const start = Math.max(0, position - EXCERPT_LENGTH / 2);
  const part = line.slice(start, start + EXCERPT_LENGTH * 2);
  return start > 0 ? `…${part}` : part;
}

/** Notes, tables and pictures of one storage. */
export class Vault implements NoteFiles {
  readonly storage: Storage;
  #notes = new Map<string, CachedNote>();
  #listing: Promise<Listing> | null = null;
  #listeners = new Set<() => void>();

  constructor(storage: Storage) {
    this.storage = storage;
  }

  /** Adds a listener of changes of the files and returns a function that removes it. */
  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Forgets the list of the files, so that the next request reads it again. */
  invalidate(): void {
    this.#listing = null;
  }

  /** Runs a change of the files and reports it to the listeners. */
  async #change<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } finally {
      this.invalidate();
      for (const listener of this.#listeners) {
        listener();
      }
    }
  }

  /** Returns the list of the files. */
  #list(): Promise<Listing> {
    if (!this.#listing) {
      const listing = this.storage.list();
      this.#listing = listing;
      listing.catch(() => this.invalidate());
    }
    return this.#listing;
  }

  /**
   * Lists the folders, the notes, the tables and the pictures.
   *
   * - divides the files by their kinds
   * - sorts the paths without regard to case
   */
  async list(): Promise<Contents> {
    const { folders, files } = await this.#list();
    const sort = (paths: string[]) =>
      paths
        .map((path) => ({ path, key: fold(stripExtension(path)) }))
        .sort((a, b) => (a.key < b.key ? -1 : Number(a.key > b.key)))
        .map(({ path }) => path);
    const paths = files.map(({ path }) => path);
    const summarize = (id: string) => ({
      id,
      folderId: folderOf(id),
      title: splitExtension(fileName(id))[0],
    });
    return {
      folders: sort(folders).map((id) => ({
        id,
        parentId: folderOf(id),
        name: fileName(id),
      })),
      notes: sort(paths.filter(isNote)).map(summarize),
      tables: sort(paths.filter(isTable)).map(summarize),
      pictures: sort(paths.filter(isPicture)),
    };
  }

  /** Returns the files with notes and tables. */
  async scan(): Promise<StoredFile[]> {
    this.invalidate();
    const { files } = await this.#list();
    return files.filter(({ path }) => isNote(path) || isTable(path));
  }

  /** Reads the text of a file. Uses the cached text while the file has not changed. */
  async #read({ path, modified, size }: StoredFile): Promise<CachedNote> {
    const known = this.#notes.get(path);
    if (known?.modified === modified && known.size === size) {
      return known;
    }
    const cached = { ...(await this.storage.readText(path)), modified, size };
    this.#notes.set(path, cached);
    return cached;
  }

  /** Returns the hash of a file from the list. */
  async versionOf(file: StoredFile): Promise<string> {
    return (await this.#read(file)).version;
  }

  /**
   * Returns all notes with their texts.
   *
   * - reads the changed files, several at the same time
   * - skips the files that cannot be read
   * - forgets the missing files
   */
  async #load(): Promise<LoadedNote[]> {
    const files = (await this.#list()).files.filter(({ path }) => isNote(path));
    const notes: LoadedNote[] = [];
    for (let start = 0; start < files.length; start += MAX_READS) {
      const part = files.slice(start, start + MAX_READS);
      const results = await Promise.allSettled(
        part.map(async (file) => ({ file, cached: await this.#read(file) })),
      );
      for (const result of results) {
        if (result.status === "fulfilled") {
          notes.push(result.value);
        }
      }
    }
    const paths = new Set(files.map(({ path }) => path));
    for (const path of this.#notes.keys()) {
      if (!paths.has(path) && isNote(path)) {
        this.#notes.delete(path);
      }
    }
    return notes;
  }

  /** Reads the exact text of a file. */
  readExact(path: string): Promise<StoredText> {
    return this.storage.readText(path);
  }

  /** Replaces the exact text of a file. Fails if the file has another version. */
  replaceExact(path: string, text: string, version: string): Promise<string> {
    return this.#change(() => this.storage.replace(path, text, version));
  }

  /** Reads a note. CRLF line breaks are converted to LF. */
  async read(path: string): Promise<{ content: string; version: string }> {
    const { text, version } = await this.storage.readText(path);
    const content = isCrlf(text) ? text.replaceAll("\r\n", "\n") : text;
    return { content, version };
  }

  /**
   * Saves the text of a note and returns its new version.
   *
   * - fails if the file has another version
   * - keeps CRLF line breaks if the file has them
   */
  async write(path: string, content: string, version: string): Promise<string> {
    const current = await this.storage.readText(path);
    if (current.version !== version) {
      throw new AppError("changed");
    }
    const text = isCrlf(current.text)
      ? content.replaceAll("\n", "\r\n")
      : content;
    return this.replaceExact(path, text, version);
  }

  /** Returns the address of a picture in the memory of the page. The page releases it when the picture is not shown. */
  async pictureUrl(path: string): Promise<string> {
    const extension = path.split(".").at(-1)?.toLowerCase() ?? "";
    const blob = await this.storage.readBlob(path);
    return URL.createObjectURL(
      new Blob([blob], { type: PICTURE_TYPES[extension] }),
    );
  }

  /** Creates a file with the given path. Fails if the path is taken. */
  add(path: string, content: FileContent): Promise<string> {
    return this.#change(() => this.storage.create(path, content));
  }

  /** Creates a missing file again and returns its version. Fails if the path is taken. */
  async restore(path: string, text: string): Promise<string> {
    await this.add(path, text);
    return hash(text);
  }

  /** Saves a text as a new file next to another one. */
  duplicate(path: string, text: string): Promise<string> {
    return this.place(path, text);
  }

  /** Creates a file with its folders and returns its path. Adds a number to a taken name. */
  place(path: string, text: string): Promise<string> {
    return withNumber((number) => this.add(numbered(path, number), text));
  }

  /** Creates a note and returns its path. Adds a number to a taken name. */
  async create(
    folder: string | null,
    title: string,
    content: string,
  ): Promise<string> {
    checkName(title);
    return this.place(joinPath(folder, `${title}.md`), content);
  }

  /** Creates a table and returns its path. Adds a number to a taken name. */
  async createTable(
    folder: string | null,
    title: string,
    content: string,
  ): Promise<string> {
    checkName(title);
    return this.place(joinPath(folder, `${title}.base`), content);
  }

  /** Creates a folder and returns its path. */
  async createFolder(parent: string | null, name: string): Promise<string> {
    checkName(name);
    const path = joinPath(parent, name);
    return this.#change(() => this.storage.createFolder(path));
  }

  /** Moves a note, creates the folders of its new path and returns the path. Adds a number to a taken name. */
  async relocate(path: string, stem: string): Promise<string> {
    const target = await withNumber((number) =>
      this.#change(() => this.storage.move(path, numbered(stem, number))),
    );
    await this.removeEmptyFolders(path);
    return target;
  }

  /** Removes the folders around a path that have no contents. */
  removeEmptyFolders(path: string): Promise<void> {
    return this.#change(async () => {
      let folder = folderOf(path);
      while (folder && (await this.storage.removeEmptyFolder(folder))) {
        folder = folderOf(folder);
      }
    });
  }

  /** Finds the notes whose links change after a move, with their new paths and texts and their old versions. */
  async #findUpdates(from: string, to: string) {
    const notes = await this.#load();
    const paths = notes.map(({ file }) => file.path);
    const index = new LinkIndex(paths);
    const moved = new Map<string, string>();
    for (const path of paths) {
      const next = movedPath(path, from, to);
      if (next !== path) {
        moved.set(path, next);
      }
    }
    return notes.flatMap(({ file: { path }, cached: { text, version } }) => {
      const updated = updateLinks(text, index, moved);
      return updated === null
        ? []
        : [{ path: moved.get(path) ?? path, text: updated, version }];
    });
  }

  /** Returns the number of notes whose links change after a move. */
  async countLinkUpdates(from: string, to: string): Promise<number> {
    return (await this.#findUpdates(from, to)).length;
  }

  /**
   * Renames or moves a note or a folder.
   *
   * - checks a new name
   * - moves the file or the folder
   * - updates the links to the moved notes if it is asked to
   */
  async move(from: string, to: string, updatesLinks: boolean): Promise<void> {
    if (fileName(from) !== fileName(to)) {
      checkName(splitExtension(fileName(to))[0]);
    }
    const updates = updatesLinks ? await this.#findUpdates(from, to) : [];
    await this.#change(async () => {
      await this.storage.move(from, to);
      for (const { path, text, version } of updates) {
        try {
          await this.storage.replace(path, text, version);
        } catch (error) {
          console.error("Failed to update the links of a note", error);
        }
      }
    });
  }

  /** Changes the title of a note, updates the links to it and returns its path. Adds a number to a taken name. */
  rename(path: string, title: string): Promise<string> {
    return withNumber(async (number) => {
      const target = numbered(withTitle(path, title), number);
      if (target !== path) {
        await this.move(path, target, true);
      }
      return target;
    });
  }

  /** Deletes a file or a folder with its contents. */
  remove(path: string): Promise<void> {
    return this.#change(() => this.storage.remove(path));
  }

  /** Finds the notes whose name and text contain all words of a query. Matches in names come first. */
  async search(query: string): Promise<FoundNote[]> {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const found: { isTextOnly: boolean; path: string; text: string }[] = [];
    for (const { file, cached } of await this.#load()) {
      const name = fold(stripExtension(file.path));
      cached.folded ??= fold(cached.text);
      const { folded } = cached;
      if (words.every((word) => name.includes(word) || folded.includes(word))) {
        const own = fileName(name);
        found.push({
          isTextOnly: !words.every((word) => own.includes(word)),
          path: file.path,
          text: cached.text,
        });
      }
    }
    return found
      .sort(
        (a, b) =>
          Number(a.isTextOnly) - Number(b.isTextOnly) ||
          (a.path < b.path ? -1 : 1),
      )
      .slice(0, MAX_RESULTS)
      .map(({ path, text }) => ({ path, excerpt: buildExcerpt(text, words) }));
  }

  /** Returns the notes that link to a note. */
  async findBacklinks(path: string): Promise<string[]> {
    const notes = await this.#load();
    const index = new LinkIndex(notes.map(({ file }) => file.path));
    return notes
      .filter(({ file, cached }) => {
        cached.targets ??= findLinks(cached.text).map(({ target }) => target);
        return (
          file.path !== path &&
          cached.targets.some((target) => index.resolve(target) === path)
        );
      })
      .map(({ file }) => file.path);
  }

  /** Returns the notes with their properties and tags. */
  async #index(): Promise<IndexedNote[]> {
    return (await this.#load()).map(({ file, cached }) => {
      cached.data ??= readNoteData(file.path, cached.text);
      return { file, data: cached.data };
    });
  }

  /** Returns the notes that satisfy a filter, in the requested order. */
  async query(query: TableQuery): Promise<TableRows> {
    return queryNotes(await this.#index(), query);
  }

  /** Returns the properties that occur in the notes. */
  async listProperties(): Promise<KnownProperty[]> {
    return listKnownProperties(await this.#index());
  }
}
