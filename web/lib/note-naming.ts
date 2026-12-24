import type { NoteSession } from "@/lib/note-session";
import { titleOf } from "@/lib/paths";
import { isRemoved } from "@/lib/removal";
import { openFile, stage } from "@/lib/state";
import { titleFromText } from "@/lib/title-from-text";
import { currentNotes, getTexts, moveOpenFile, refresh } from "@/lib/workspace";

/** Number that is added to a taken name. */
const NUMBER = / \d+$/;

/** Titles that the open notes have taken from their texts. */
const takenTitles = new WeakMap<NoteSession, string>();

/** End of the latest naming. */
let latest: Promise<void> = Promise.resolve();

/** Returns true if the user has chosen the title of a note. */
function hasOwnTitle(session: NoteSession): boolean {
  const title = titleOf(session.getSnapshot().path);
  const { newNote } = getTexts();
  return (
    title !== takenTitles.get(session) &&
    title !== newNote &&
    title.replace(NUMBER, "") !== newNote
  );
}

/**
 * Names a note after its first line.
 *
 * - skips a note without changes, with a title from the user or with a deletion that can be undone
 * - renames the file and updates the links to it
 * - gives the open file its new path
 */
async function applyName(session: NoteSession): Promise<void> {
  const { path, draft } = session.getSnapshot();
  const title = titleFromText(draft);
  if (
    stage.get() !== "ready" ||
    !title ||
    !session.wasEdited ||
    isRemoved(path) ||
    hasOwnTitle(session) ||
    [titleOf(path), titleOf(path).replace(NUMBER, "")].includes(title)
  ) {
    return;
  }
  const notes = currentNotes();
  const next = await notes.rename(session, title);
  if (next === null) {
    return;
  }
  takenTitles.set(session, titleOf(next));
  if (stage.get() !== "ready" || currentNotes() !== notes) {
    return;
  }
  if (openFile.get()?.session === session) {
    moveOpenFile(next);
  }
  await refresh();
}

/** Names a note after its first line when the user has finished the line or left the note. */
export function nameNote(session: NoteSession): void {
  latest = latest
    .then(() => applyName(session))
    .catch((error) => console.error("Failed to name the note:", error));
}

/** Waits until the notes have their names. */
export function finishNaming(): Promise<void> {
  return latest;
}
