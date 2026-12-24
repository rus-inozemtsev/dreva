/** Contents of a file: a text, or the bytes of a picture. */
export type FileContent = string | Blob;

/** File of a storage. */
export interface StoredFile {
  path: string;
  /** Time of the last change in milliseconds. */
  modified: number;
  /** Time of the creation in milliseconds. */
  created: number;
  /** Size in bytes. */
  size: number;
}

/** Folders and files of a storage without hidden ones. */
export interface Listing {
  folders: string[];
  files: StoredFile[];
}

/** Text with the hash by which its later changes are noticed. */
export interface StoredText {
  text: string;
  version: string;
}

/**
 * Place that keeps files with notes.
 *
 * - a missing item fails with the error "notFound"
 * - a taken path fails with the error "exists"
 */
export interface Storage {
  list(): Promise<Listing>;
  /** Reads a text. Fails with the error "notText" if the file is not a text. */
  readText(path: string): Promise<StoredText>;
  /** Reads any file. */
  readBlob(path: string): Promise<Blob>;
  /** Creates a file with the folders of its path. Returns the path with the names of the existing folders. */
  create(path: string, content: FileContent): Promise<string>;
  /** Replaces a text and returns its new version. Fails with the error "changed" if the file has another version. */
  replace(path: string, text: string, version: string): Promise<string>;
  /** Creates a folder with the folders of its path. */
  createFolder(path: string): Promise<string>;
  /** Moves a file or a folder. Creates the folders of the new path. */
  move(from: string, to: string): Promise<string>;
  /** Removes a file or a folder with its contents. */
  remove(path: string): Promise<void>;
  /** Removes a folder if it is empty. Returns false if it has contents. */
  removeEmptyFolder(path: string): Promise<boolean>;
  /** Calls the function after changes from outside and returns a function that stops it. */
  watch(onChange: () => void): () => void;
}
