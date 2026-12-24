import { createNote, createTable } from "@/lib/note-actions";
import { folderForm, stage } from "@/lib/state";

/** Name of an action that has no state of its own. */
export type Action =
  | "createNote"
  | "createTable"
  | "createFolder"
  | "exportAll"
  | "openSettings"
  | "openShortcuts"
  | "search"
  | "showList"
  | "sync";

/** Actions that work without an open storage. */
const FREE_ACTIONS: Action[] = ["openSettings", "openShortcuts"];

/** Known actions. The browser and the Mac app add their own ones at the start. */
const actions: Partial<Record<Action, () => void>> = {
  createNote: () => void createNote(),
  createTable: () => void createTable(),
  createFolder: () => folderForm.set({}),
};

/** Adds actions or replaces the known ones. */
export function addActions(more: Partial<Record<Action, () => void>>): void {
  Object.assign(actions, more);
}

/** Runs an action by its name. Before the storage opens, only the windows work. */
export function runAction(action: Action): void {
  if (stage.get() === "ready" || FREE_ACTIONS.includes(action)) {
    actions[action]?.();
  }
}
