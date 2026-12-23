/** Link to a note by its title, with an optional heading and an optional text. */
const LINK = /\[\[([^[\]|#\n]+)((?:#[^[\]|\n]*)?(?:\|[^[\]\n]*)?)\]\]/g;

/** Characters that have a special meaning in links. */
const RESERVED = /[[\]|#\n\r]/g;

/** Largest number of characters in a title that is taken from the content. */
const MAX_DERIVED_LENGTH = 80;

/** Returns the titles to which a text links, without repetitions. */
export function findLinks(content: string): string[] {
  const titles = [...content.matchAll(LINK)].map(([, title]) => title.trim());
  return [...new Set(titles.filter(Boolean))];
}

/**
 * Replaces a title in the links of a text.
 *
 * - compares the titles without regard to case
 * - keeps the headings and the texts of the links
 */
export function renameLinks(content: string, from: string, to: string): string {
  const target = from.toLowerCase();
  return content.replace(LINK, (link, title: string, rest: string) =>
    title.trim().toLowerCase() === target ? `[[${to}${rest}]]` : link,
  );
}

/** Checks that a title can be used in a link. */
export function isValidTitle(title: string): boolean {
  return title.trim() !== "" && title.search(RESERVED) === -1;
}

/**
 * Takes the title of a new note from its content.
 *
 * - takes the first line with text, without the marks of a heading and the reserved characters
 * - shortens a long line
 * - removes the line from the content if the title repeats it in full
 * - returns null if the content has no suitable line
 */
export function deriveTitle(
  content: string,
): { title: string; content: string } | null {
  const text = content.trim();
  const [line] = text.split("\n", 1);
  const heading = line.replace(/^#{1,6}\s+/, "").trim();
  const clean = heading.replace(RESERVED, " ").replace(/\s+/g, " ").trim();
  const title = [...clean].slice(0, MAX_DERIVED_LENGTH).join("").trim();
  if (!title) {
    return null;
  }
  return {
    title,
    content: title === heading ? text.slice(line.length).trim() : text,
  };
}
