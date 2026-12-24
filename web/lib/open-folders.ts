/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { folderOf } from "@/lib/paths";
import { createStore } from "@/lib/store";

/** Key under which the open folders are stored. */
const KEY = "open-folders";

/** Folders of the tree whose contents are shown. */
export const openFolders = createStore<ReadonlySet<string>>(new Set());

/** Shows the folders that were open during the previous visit. */
export function restoreFolders(): void {
  try {
    openFolders.set(new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]")));
  } catch {
    openFolders.set(new Set());
  }
}

/** Changes the set of the open folders and stores it. */
function change(update: (folders: Set<string>) => void): void {
  const next = new Set(openFolders.get());
  update(next);
  openFolders.set(next);
  localStorage.setItem(KEY, JSON.stringify([...next]));
}

/** Opens or closes a folder. */
export function toggleFolder(path: string, isOpen: boolean): void {
  change((folders) => {
    if (isOpen) {
      folders.add(path);
    } else {
      folders.delete(path);
    }
  });
}

/** Opens all folders around an item. */
export function revealItem(path: string): void {
  change((folders) => {
    for (
      let folder = folderOf(path);
      folder !== null;
      folder = folderOf(folder)
    ) {
      folders.add(folder);
    }
  });
}
