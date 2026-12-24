/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
 */
import { addActions } from "@/lib/actions";
import type { AppMessages } from "@/lib/app-messages";
import { SEARCH_FIELD, SETTINGS, SHORTCUTS_LIST } from "@/lib/element-ids";
import { fileActions } from "@/lib/file-actions";
import { currentStorage } from "@/lib/open-storage";
import { showDialog } from "@/lib/show-dialog";
import { openFile, searchText } from "@/lib/state";
import { downloadFile, exportAll } from "@/lib/transfer";
import { open, run } from "@/lib/workspace";

/** Screens on which an open file covers the list. */
const NARROW_SCREEN = "(width < 48rem)";

/** Opens a window that the page already has. */
function openDialog(id: string): void {
  const dialog = document.getElementById(id);
  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    showDialog(dialog);
  }
}

/** Shows the list on a narrow screen and moves the focus to the search. */
function search(): void {
  if (openFile.get() && window.matchMedia(NARROW_SCREEN).matches) {
    void open(null);
  }
  setTimeout(() => {
    const field = document.getElementById(SEARCH_FIELD) as HTMLInputElement;
    field.focus();
    field.select();
  });
}

/** Closes the open file and the search. */
function showList(): void {
  searchText.set("");
  void open(null);
}

/** Adds the actions that only the browser has. */
export function addWebActions(texts: AppMessages): void {
  addActions({
    exportAll: () => void run(exportAll),
    openSettings: () => openDialog(SETTINGS),
    openShortcuts: () => openDialog(SHORTCUTS_LIST),
    search,
    showList,
    sync: () => void currentStorage().syncer?.run(),
  });
  fileActions.set([
    {
      name: "downloadNote",
      icon: "download",
      label: texts.downloadNote,
      run: downloadFile,
    },
  ]);
}
