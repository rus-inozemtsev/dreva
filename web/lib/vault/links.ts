/**
 * @see https://help.obsidian.md/links
 */
import { fileName, folderOf, isTable } from "@/lib/paths";
import { fold } from "@/lib/vault/text";

/** Extension of a file with a note. */
const NOTE_EXTENSION = /\.md$/i;

/** Link to a note, with an optional heading and an optional text. */
const LINK = /\[\[([^[\]|#]+)[^[\]]*\]\]/g;

/** Start or end of a block of code. */
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/s;

/** Link between notes. */
export interface Link {
  /** Name or path of the note without spaces around it. */
  target: string;
  /** Position of the target in the text. */
  start: number;
}

/** Returns true if the path has the extension of a note. */
export function isNote(path: string): boolean {
  return NOTE_EXTENSION.test(path);
}

/** Returns the path without the extension of a note. */
export function stripExtension(path: string): string {
  return path.replace(NOTE_EXTENSION, "");
}

/** Divides a path into the part before the extension and the extension. A path without an extension belongs to a note. */
export function splitExtension(path: string): [string, string] {
  if (isTable(path)) {
    return [path.slice(0, -".base".length), ".base"];
  }
  return [stripExtension(path), ".md"];
}

/** Replaces the inline code of a line with other characters and keeps the length of the line. */
export function maskCode(line: string): string {
  return line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/gs, (code) =>
    "`".repeat(code.length),
  );
}

/** Calls the function for each line outside blocks of code, with the position of the line in the text. */
export function visitLines(
  text: string,
  visit: (line: string, offset: number) => void,
): void {
  let offset = 0;
  let fence: string | null = null;
  for (const line of text.split(/(?<=\n)/)) {
    const [, marks = "", rest = ""] = line.match(FENCE) ?? [];
    if (fence) {
      if (marks.startsWith(fence) && !rest.trim()) {
        fence = null;
      }
    } else if (marks && !(marks.startsWith("`") && rest.includes("`"))) {
      fence = marks;
    } else {
      visit(line, offset);
    }
    offset += line.length;
  }
}

/**
 * Finds the links of a text.
 *
 * - skips blocks of code
 * - skips inline code
 */
export function findLinks(text: string): Link[] {
  const links: Link[] = [];
  visitLines(text, (line, offset) => {
    for (const match of maskCode(line).matchAll(LINK)) {
      const name = match[1] ?? "";
      const target = name.trim();
      if (target) {
        const indent = name.length - name.trimStart().length;
        links.push({ target, start: offset + match.index + 2 + indent });
      }
    }
  });
  return links;
}

/** Converts a path or a target to the form in which they are compared. */
function normalize(path: string): string {
  return fold(stripExtension(path.replace(/^\/+/, "")));
}

/** Notes by the names and the paths that lead to them. */
export class LinkIndex {
  #paths = new Map<string, string>();
  #names = new Map<string, string[]>();

  /** Builds the index. With equal names, the note with the shortest path comes first. */
  constructor(notes: Iterable<string>) {
    for (const note of notes) {
      const key = normalize(note);
      const name = fileName(key);
      const same = this.#names.get(name) ?? [];
      same.push(note);
      this.#names.set(name, same);
      this.#paths.set(key, note);
    }
    const depth = (path: string) => path.split("/").length;
    for (const same of this.#names.values()) {
      same.sort((a, b) => depth(a) - depth(b) || (a < b ? -1 : 1));
    }
  }

  /**
   * Finds the note to which a target leads.
   *
   * - looks for the full path
   * - otherwise looks for a note with this name whose path ends with the target
   */
  resolve(target: string): string | undefined {
    const key = normalize(target);
    const hasPath = folderOf(key) !== null;
    return (
      (hasPath ? this.#paths.get(key) : undefined) ??
      this.#names
        .get(fileName(key))
        ?.find((note) => !hasPath || normalize(note).endsWith(`/${key}`))
    );
  }
}

/**
 * Updates the links of a text after notes have moved.
 *
 * - finds the links that led to the moved notes
 * - keeps a link with a name as a name and a link with a path as a path
 * - returns null if no link needs a change
 */
export function updateLinks(
  text: string,
  index: LinkIndex,
  moved: Map<string, string>,
): string | null {
  let result = "";
  let position = 0;
  for (const { target, start } of findLinks(text)) {
    const newPath = moved.get(index.resolve(target) ?? "");
    if (newPath === undefined) {
      continue;
    }
    const newTarget = stripExtension(
      target.includes("/") ? newPath : fileName(newPath),
    );
    if (normalize(newTarget) !== normalize(target)) {
      result += text.slice(position, start) + newTarget;
      position = start + target.length;
    }
  }
  return position === 0 ? null : result + text.slice(position);
}
