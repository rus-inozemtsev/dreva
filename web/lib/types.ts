/** Folder of notes. */
export interface Folder {
  id: string;
  parentId: string | null;
  name: string;
}

/** Note in the list. */
export interface NoteSummary {
  id: string;
  folderId: string | null;
  title: string;
  updatedAt: string;
}

/** Search result. */
export interface FoundNote extends NoteSummary {
  excerpt: string;
}

/** Note with its content. */
export interface Note extends NoteSummary {
  content: string;
  /** Number that grows with each change of the content. */
  version: number;
}

/** Note that links to the open note. */
export interface Backlink {
  id: string;
  title: string;
}

/** Name and email of the signed-in user. */
export interface Account {
  name: string | null;
  email: string | null;
}
