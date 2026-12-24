/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal
 */
import { SEARCH_FIELD, SETTINGS, SHORTCUTS_LIST } from "@/lib/element-ids";
import { createNote, createTable } from "@/lib/note-actions";
import { folderForm, openFile, searchText, stage } from "@/lib/state";
import { exportAll } from "@/lib/transfer";
import { currentWorkspace, open, run } from "@/lib/workspace";

/** Screens on which an open file covers the list. */
const NARROW_SCREEN = "(width < 48rem)";

/** Actions of the buttons that have no state of their own. */
const ACTIONS = {
  createNote: () => void createNote(),
  createTable: () => void createTable(),
  createFolder: () => folderForm.set({}),
  exportAll: () => void run(exportAll),
  openSettings: () => openDialog(SETTINGS),
  openShortcuts: () => openDialog(SHORTCUTS_LIST),
  search: () => {
    if (openFile.get() && window.matchMedia(NARROW_SCREEN).matches) {
      void open(null);
    }
    setTimeout(() => {
      const field = document.getElementById(SEARCH_FIELD) as HTMLInputElement;
      field.focus();
      field.select();
    });
  },
  showList: () => {
    searchText.set("");
    void open(null);
  },
  sync: () => void currentWorkspace().syncer?.run(),
} as const;

/** Name of an action. */
export type Action = keyof typeof ACTIONS;

/** Actions that work without an open storage. */
const FREE_ACTIONS: Action[] = ["openSettings", "openShortcuts"];

/** Opens a window that the page already has. */
function openDialog(id: string): void {
  const dialog = document.getElementById(id);
  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    dialog.showModal();
  }
}

/** Runs an action by its name. Before the storage opens, only the windows work. */
export function runAction(action: Action): void {
  if (stage.get() === "ready" || FREE_ACTIONS.includes(action)) {
    ACTIONS[action]();
  }
}
