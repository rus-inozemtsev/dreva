/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
 */
import { NEW_TABLE } from "@/lib/base-file";
import type { DroppedItem } from "@/lib/drag";
import { focusTreeItem, leaveTreeItem } from "@/lib/list-keys";
import { finishNaming } from "@/lib/note-naming";
import type { NoteSession } from "@/lib/note-session";
import { revealItem } from "@/lib/open-folders";
import {
  deriveTitle,
  fileName,
  isInside,
  joinPath,
  movedPath,
  titleOf,
} from "@/lib/paths";
import { finishRemoval, startRemoval } from "@/lib/removal";
import {
  allContents,
  isEditing,
  notice,
  openFile,
  searchText,
  selectedFolder,
} from "@/lib/state";
import type { Folder } from "@/lib/types";
import {
  askUser,
  currentNotes,
  getTexts,
  open,
  refresh,
  rememberFile,
  run,
  showError,
  showFile,
} from "@/lib/workspace";
import { writeAddress } from "@/lib/address";

/** Creates a note and opens it in the editor. */
export function createNote(
  title = getTexts().newNote,
  parent = selectedFolder.get(),
): Promise<void> {
  return run(async () => {
    await finishRemoval();
    const path = await currentNotes().vault.create(parent, title, "");
    searchText.set("");
    isEditing.set(true);
    await refresh();
    await showFile(path);
  });
}

/** Creates a table and opens it. */
export function createTable(): Promise<void> {
  return run(async () => {
    await finishRemoval();
    const path = await currentNotes().vault.createTable(
      selectedFolder.get(),
      getTexts().tableTitle,
      NEW_TABLE,
    );
    searchText.set("");
    await refresh();
    await showFile(path);
  });
}

/** Creates the note to which a link leads. A path in the link becomes the folder if it exists. */
export function createLinked(
  target: string,
  parent: string | null,
): Promise<void> {
  const name = fileName(target);
  const path = target.slice(0, -name.length - 1);
  const isKnown = allContents.get().folders.some(({ id }) => id === path);
  return createNote(
    deriveTitle(titleOf(name))?.title ?? getTexts().untitled,
    isKnown ? path : parent,
  );
}

/**
 * Renames or moves a note, a table or a folder.
 *
 * - asks whether to update the links in other notes
 * - gives the open file its new path
 * - returns false if the user cancels the action
 */
export async function moveItem(from: string, to: string): Promise<boolean> {
  if (from === to) {
    return true;
  }
  const notes = currentNotes();
  const texts = getTexts();
  await finishRemoval();
  await notes.saveAll();
  const count = await notes.vault.countLinkUpdates(from, to);
  const answer =
    count > 0
      ? await askUser({
          title: texts.updateLinksTitle,
          text: `${texts.updateLinksText} ${count}`,
          confirm: texts.updateLinks,
          decline: texts.leaveLinks,
        })
      : false;
  if (answer === null) {
    return false;
  }
  await notes.move(from, to, answer);
  const folder = selectedFolder.get();
  selectedFolder.set(folder && movedPath(folder, from, to));
  const file = openFile.get();
  if (file) {
    const path = movedPath(file.path, from, to);
    openFile.set({ ...file, path });
    writeAddress(path, false);
    rememberFile(path);
    revealItem(path);
  }
  await refresh();
  return true;
}

/** Moves an item to a folder on which the user has dropped it. */
export function dropItem({ id }: DroppedItem, folder: string | null): void {
  if (folder === null || !isInside(folder, id)) {
    void run(() => moveItem(id, joinPath(folder, fileName(id))));
  }
}

/** Returns true if a folder has something inside. */
function isFilled(id: string): boolean {
  const { folders, notes, tables, pictures } = allContents.get();
  const paths = [...folders, ...notes, ...tables].map((item) => item.id);
  return [...paths, ...pictures].some(
    (path) => path !== id && isInside(path, id),
  );
}

/**
 * Deletes a note, a table or a folder after the time during which the user can return it.
 *
 * - asks about a folder that is not empty
 * - moves the focus to the neighbor in the tree and closes the deleted file
 * - returns the file, the folder and the focus if the deletion is undone
 */
export async function removeItem(item: DroppedItem): Promise<void> {
  const { kind, id } = item;
  const texts = getTexts();
  const isConfirmed =
    !isFilled(id) ||
    (await askUser({
      title: texts.deleteFolder,
      text: fileName(id),
      confirm: texts.remove,
      isDangerous: true,
    }));
  if (!isConfirmed) {
    return;
  }
  const file = openFile.get()?.path;
  const openPath = file && isInside(file, id) ? file : null;
  const notes = currentNotes();
  notice.set(null);
  leaveTreeItem();
  startRemoval({
    path: id,
    onCommit: async () => {
      try {
        await notes.remove(id);
        await refresh();
      } catch (error) {
        showError(error);
      }
    },
    onUndo: () => {
      if (openPath) {
        void open(openPath);
      }
      if (kind === "folder") {
        selectedFolder.set(id);
      }
      focusTreeItem(item);
    },
  });
  if (kind === "folder" && selectedFolder.get() === id) {
    selectedFolder.set(null);
  }
  if (openPath) {
    await open(null, false);
  }
}

/** Deletes an open note after it has received its name. */
export async function removeNote(session: NoteSession): Promise<void> {
  await finishNaming();
  await removeItem({ kind: "note", id: session.getSnapshot().path });
}

/** Saves the form of a folder: renames or moves the edited one, or creates a new one. */
export async function saveFolder(
  edited: Folder | undefined,
  { name, parentId }: Pick<Folder, "name" | "parentId">,
): Promise<void> {
  await finishRemoval();
  if (edited) {
    await moveItem(edited.id, joinPath(parentId, name));
    return;
  }
  const path = await currentNotes().vault.createFolder(parentId, name);
  revealItem(path);
  selectedFolder.set(path);
  await refresh();
}
