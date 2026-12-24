"use client";

import { runAction } from "@/lib/actions";
import { focusedTreeItem } from "@/lib/list-keys";
import { removeItem } from "@/lib/note-actions";
import { canOpenFolders, chooseFolder } from "@/lib/places";
import { undoRemoval } from "@/lib/removal";
import { switchPlace } from "@/lib/start";
import { allContents, folderForm, selectedFolder } from "@/lib/state";
import { useShortcuts } from "@/lib/use-shortcuts";
import { run } from "@/lib/workspace";

/** Asks the user for a folder and opens it. */
async function openFolder(): Promise<void> {
  const place = await chooseFolder();
  if (place) {
    await switchPlace(place);
  }
}

/** Handles the keys of the working part. */
export function Keyboard() {
  useShortcuts({
    search: () => runAction("search"),
    newNote: () => runAction("createNote"),
    newTable: () => runAction("createTable"),
    newFolder: () => runAction("createFolder"),
    editFolder: () => {
      const id = selectedFolder.get();
      const folder = allContents.get().folders.find((item) => item.id === id);
      if (!folder) {
        return false;
      }
      folderForm.set({ folder });
    },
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
    openFolder: () => {
      if (!canOpenFolders()) {
        return false;
      }
      void run(openFolder);
    },
    exportAll: () => runAction("exportAll"),
    sync: () => runAction("sync"),
    settings: () => runAction("openSettings"),
    help: () => runAction("openShortcuts"),
  });
  return null;
}
