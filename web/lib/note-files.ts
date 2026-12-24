import type { KnownProperty, TableRows } from "@/lib/table-data";
import type { Contents, FoundNote } from "@/lib/types";
import type { TableQuery } from "@/lib/vault/note-index";

/** Text of a file with the hash of the file. */
export interface NoteFile {
  content: string;
  version: string;
}

/**
 * Notes of one storage as the interface sees them.
 *
 * - paths are relative to the storage and use "/"
 * - a failed operation throws an error whose code the interface can explain
 */
export interface NoteFiles {
  /** Forgets what is known about the files, so that the next request reads them again. */
  invalidate(): void;
  list(): Promise<Contents>;
  read(path: string): Promise<NoteFile>;
  /** Saves a text and returns its new version. Fails with the error "changed" if the file has another version. */
  write(path: string, content: string, version: string): Promise<string>;
  /** Creates a missing file again and returns its version. */
  restore(path: string, content: string): Promise<string>;
  /** Saves a text as a new file next to another one and returns its path. */
  duplicate(path: string, content: string): Promise<string>;
  /** Creates a note and returns its path. Adds a number to a taken name. */
  create(
    folder: string | null,
    title: string,
    content: string,
  ): Promise<string>;
  /** Creates a table and returns its path. Adds a number to a taken name. */
  createTable(
    folder: string | null,
    title: string,
    content: string,
  ): Promise<string>;
  /** Creates a folder and returns its path. */
  createFolder(parent: string | null, name: string): Promise<string>;
  /** Returns the number of notes whose links change after a move. */
  countLinkUpdates(from: string, to: string): Promise<number>;
  /** Moves a file or a folder and updates the links to it if it is asked to. */
  move(from: string, to: string, updatesLinks: boolean): Promise<void>;
  /** Changes the title of a note, updates the links to it and returns its path. Adds a number to a taken name. */
  rename(path: string, title: string): Promise<string>;
  /** Deletes a file or a folder with its contents. */
  remove(path: string): Promise<void>;
  /** Finds the notes that contain all words of a query. */
  search(query: string): Promise<FoundNote[]>;
  /** Returns the paths of the notes that link to a note. */
  findBacklinks(path: string): Promise<string[]>;
  /** Returns the notes that satisfy the conditions of a table. */
  query(query: TableQuery): Promise<TableRows>;
  /** Returns the properties that occur in the notes. */
  listProperties(): Promise<KnownProperty[]>;
  /** Returns an address at which the page can show a picture. */
  pictureUrl(path: string): Promise<string>;
}
