/**
 * @see https://codemirror.net/docs/ref/#state.Facet
 */
import { Facet } from "@codemirror/state";
import type { LinkSource } from "@/lib/note-links";

/** Names of the actions with the rows and the columns of a table. */
export interface TableActions {
  rowAbove: string;
  rowBelow: string;
  removeRow: string;
  columnLeft: string;
  columnRight: string;
  removeColumn: string;
}

/** Connection of the editor with the files around the note. */
export interface NoteContext {
  /** Returns true if a link leads nowhere yet. */
  isMissing: (source: LinkSource) => boolean;
  openLink: (source: LinkSource) => void;
  /** Loads the address of a picture. Returns null if there is no such picture. */
  loadPicture: (source: LinkSource) => Promise<string | null>;
  /** Names of the actions with the rows and the columns of a table. */
  tableActions: TableActions;
}

/** Facet with the connection of the editor. */
export const noteContext = Facet.define<NoteContext, NoteContext | null>({
  combine: ([context = null]) => context,
});
