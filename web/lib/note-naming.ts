import { writeAddress } from "@/lib/address";
import { skipProperties } from "@/lib/front-matter";
import type { NoteSession } from "@/lib/note-session";
import { revealItem } from "@/lib/open-folders";
import { deriveTitle, titleOf } from "@/lib/paths";
import { plainText } from "@/lib/plain-text";
import { isRemoved } from "@/lib/removal";
import { openFile, stage } from "@/lib/state";
import { currentNotes, getTexts, refresh, rememberFile } from "@/lib/workspace";

/** Characters that some file systems do not allow in a name, and dots at its end. */
const UNSUPPORTED = /[<>"?*]|[.\s]+$/g;

/** Number that is added to a taken name. */
const NUMBER = / \d+$/;

/** Titles that the open notes have taken from their texts. */
const takenTitles = new WeakMap<NoteSession, string>();

/** End of the latest naming. */
let latest: Promise<void> = Promise.resolve();

/**
 * Takes the title of a note from its first line with text.
 *
 * - skips the block of properties
 * - removes the marks of Markdown and the characters that a file name cannot have
 * - returns null if the line has no suitable characters
 */
export function titleFromText(text: string): string | null {
  const [line = ""] = skipProperties(text).trim().split("\n", 1);
  const title = deriveTitle(plainText(line))?.title;
  return title?.replace(UNSUPPORTED, "").trim() || null;
}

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
    openFile.set({ path: next, session });
    writeAddress(next, false);
    rememberFile(next);
    revealItem(next);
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
