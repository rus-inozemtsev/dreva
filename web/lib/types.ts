/** Folder of notes. */
export interface Folder {
  /** Path of the folder. */
  id: string;
  parentId: string | null;
  name: string;
}

/** Note or table in the list. */
export interface NoteSummary {
  /** Path of the file. */
  id: string;
  folderId: string | null;
  title: string;
}

/** Folders and files of the open storage. */
export interface Contents {
  folders: Folder[];
  notes: NoteSummary[];
  tables: NoteSummary[];
  /** Paths of the pictures. */
  pictures: string[];
}

/** Search result. */
export interface FoundNote {
  path: string;
  excerpt: string;
}

/** Signed-in user. */
export interface Account {
  id: string;
  name: string | null;
  email: string | null;
}
