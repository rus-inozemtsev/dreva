import type { NoteSession } from "@/lib/note-session";
import type { Place } from "@/lib/places";
import { createStore } from "@/lib/store";
import type { Contents, Folder } from "@/lib/types";

/** Message over the notes. */
interface Notice {
  text: string;
  isError?: boolean;
}

/** Question to the user. */
export interface Question {
  title: string;
  text?: string;
  /** Name of the main answer. */
  confirm: string;
  /** True if the main answer deletes something. */
  isDangerous?: boolean;
  /** Name of the other answer. Without it, the user can only confirm or cancel. */
  decline?: string;
  /** Handles the answer. It is null if the user cancels the action. */
  onAnswer: (answer: boolean | null) => void;
}

/** Open note or table. A table has no session. */
interface OpenFile {
  path: string;
  session: NoteSession | null;
}

/** State of the storage: it is being read, shown, waits for an access, belongs to another account, or cannot be used. */
export type Stage = "loading" | "ready" | "locked" | "foreign" | "unsupported";

/** Storage without files. */
export const NO_CONTENTS: Contents = {
  folders: [],
  notes: [],
  tables: [],
  pictures: [],
};

/** State of the open storage. */
export const stage = createStore<Stage>("loading");

/** Open storage. */
export const openPlace = createStore<Place | null>(null);

/** Files of the open storage. */
export const allContents = createStore<Contents>(NO_CONTENTS);

/** Open note or table. */
export const openFile = createStore<OpenFile | null>(null);

/** Folder in which new notes appear. */
export const selectedFolder = createStore<string | null>(null);

/** Open form of a folder. Without a folder the form creates one. */
export const folderForm = createStore<{ folder?: Folder } | null>(null);

/** Text of the search field. */
export const searchText = createStore("");

/** True if notes open in the editor, false if they open for reading. */
export const isEditing = createStore(false);

/** Message over the notes. */
export const notice = createStore<Notice | null>(null);

/** Question that waits for an answer. */
export const question = createStore<Question | null>(null);
