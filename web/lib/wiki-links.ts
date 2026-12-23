/**
 * @see https://github.com/syntax-tree/mdast-util-find-and-replace#api
 * @see https://unifiedjs.com/learn/guide/create-a-remark-plugin/
 */
import type { Link, Root } from "mdast";
import { findAndReplace } from "mdast-util-find-and-replace";

/** Link to a note by its title, with an optional heading and an optional text. */
const LINK = /\[\[([^[\]|#\n]+)(#[^[\]|\n]*)?(?:\|([^[\]\n]*))?\]\]/g;

/** Start of the address that stands for a note in the rendered text. */
const PREFIX = "#note=";

/** Remark plugin that turns links between notes into Markdown links. */
export function remarkWikiLinks() {
  return (tree: Root) => {
    findAndReplace(tree, [
      LINK,
      (_match: string, title: string, heading = "", text = ""): Link => ({
        type: "link",
        url: `${PREFIX}${encodeURIComponent(title.trim())}`,
        children: [
          { type: "text", value: text.trim() || `${title.trim()}${heading}` },
        ],
      }),
    ]);
  };
}

/** Returns the title of the note to which an address leads, or null for another address. */
export function readNoteTitle(href: string | undefined): string | null {
  if (!href?.startsWith(PREFIX)) {
    return null;
  }
  try {
    return decodeURIComponent(href.slice(PREFIX.length)) || null;
  } catch {
    return null;
  }
}

/** Finds a note by its title without regard to case. */
export function findByTitle<T extends { title: string }>(
  notes: T[],
  title: string,
): T | undefined {
  const target = title.toLowerCase();
  return notes.find((note) => note.title.toLowerCase() === target);
}
