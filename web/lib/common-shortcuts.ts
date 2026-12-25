import { runAction } from "@/lib/actions";
import { focusedTreeItem } from "@/lib/list-keys";
import { removeItem } from "@/lib/note-actions";
import { undoRemoval } from "@/lib/removal";
import { toggleSidebar } from "@/lib/sidebar";
import { allContents, folderForm, selectedFolder } from "@/lib/state";
import type { ShortcutActions } from "@/lib/use-shortcuts";

/** Opens the form of a folder. Returns false if the storage has no such folder. */
function editFolder(id?: string | null): boolean {
  const folder = allContents.get().folders.find((item) => item.id === id);
  if (!folder) {
    return false;
  }
  folderForm.set({ folder });
  return true;
}

/** Actions of the keys that work with the list in the browser and in the Mac app. */
export const COMMON_SHORTCUTS: ShortcutActions = {
  search: () => runAction("search"),
  toggleSidebar,
  newNote: () => runAction("createNote"),
  newTable: () => runAction("createTable"),
  newFolder: () => runAction("createFolder"),
  toggleEditing: () => editFolder(focusedTreeItem()?.id),
  editFolder: () => editFolder(selectedFolder.get()),
  removeFolder: () => {
    const id = selectedFolder.get();
    if (id === null) {
      return false;
    }
    void removeItem({ kind: "folder", id });
  },
  removeSelected: () => {
    const item = focusedTreeItem();
    if (!item) {
      return false;
    }
    void removeItem(item);
  },
  undo: () => undoRemoval(),
  sync: () => runAction("sync"),
  settings: () => runAction("openSettings"),
  help: () => runAction("openShortcuts"),
};
