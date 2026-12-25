/**
 * @see https://lezer.codemirror.net/docs/ref/#common.SyntaxNode
 * @see https://help.obsidian.md/links
 */
import type { SyntaxNode } from "@lezer/common";
import { PICTURE, WIKI_LINK } from "@/lib/markdown";
import type { LinkSource } from "@/lib/note-links";

/** Part of the text. */
export interface Span {
  from: number;
  to: number;
}

/** Link or picture in the text. */
export interface InlineLink {
  source: LinkSource;
  isPicture: boolean;
  /** Visible text of the link. */
  label: Span;
}

/** Returns a part of the text in which a node was found. */
export type Slice = (from: number, to: number) => string;

/** Whole text that is one link between files. */
const WHOLE_LINK = new RegExp(`^${WIKI_LINK.source}$`);

/**
 * Reads a link between files.
 *
 * - finds the name, the heading and the text
 * - skips the backslash before the vertical bar in a table
 */
function readWikiLink(slice: Slice, node: SyntaxNode): InlineLink | null {
  const text = slice(node.from, node.to);
  const [, mark = "", name = "", heading = "", alias] =
    WHOLE_LINK.exec(text) ?? [];
  const place = `${name}${heading}`;
  const isEscaped = alias !== undefined && place.endsWith("\\");
  const target = (isEscaped ? name.replace(/\\$/, "") : name).trim();
  if (!target) {
    return null;
  }
  const start = node.from + mark.length + 2;
  const end = start + place.length;
  return {
    source: { target },
    isPicture: mark !== "" && PICTURE.test(target),
    label: alias?.trim()
      ? { from: end + 1, to: node.to - 2 }
      : { from: start, to: isEscaped ? end - 1 : end },
  };
}

/** Reads a link or a picture. Returns null for brackets without an address and for other nodes. */
export function readLink(slice: Slice, node: SyntaxNode): InlineLink | null {
  if (node.name === "WikiLink") {
    return readWikiLink(slice, node);
  }
  if (node.name === "URL") {
    return {
      source: { address: slice(node.from, node.to) },
      isPicture: false,
      label: { from: node.from, to: node.to },
    };
  }
  if (node.name !== "Link" && node.name !== "Image") {
    return null;
  }
  const [open, close] = node.getChildren("LinkMark");
  const url =
    close && node.getChildren("URL").find((item) => item.from >= close.to);
  if (!url || !open) {
    return null;
  }
  return {
    source: {
      address: slice(url.from, url.to).replace(/^<(.*)>$/, "$1"),
    },
    isPicture: node.name === "Image",
    label: { from: open.to, to: close.from },
  };
}
