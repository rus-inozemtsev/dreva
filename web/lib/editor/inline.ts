/**
 * @see https://codemirror.net/docs/ref/#language.syntaxTree
 * @see https://github.github.com/gfm/
 */
import type { EditorState } from "@codemirror/state";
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

/** Whole text that is one link between files. */
const WHOLE_LINK = new RegExp(`^${WIKI_LINK.source}$`);

/** Reads a link between files. */
function readWikiLink(state: EditorState, node: SyntaxNode): InlineLink | null {
  const text = state.sliceDoc(node.from, node.to);
  const [, mark = "", name = "", heading = "", alias] =
    WHOLE_LINK.exec(text) ?? [];
  if (!name.trim()) {
    return null;
  }
  const start = node.from + mark.length + 2;
  const end = start + name.length + heading.length;
  return {
    source: { target: name.trim() },
    isPicture: mark !== "" && PICTURE.test(name.trim()),
    label: alias?.trim()
      ? { from: end + 1, to: node.to - 2 }
      : { from: start, to: end },
  };
}

/** Reads a link or a picture. Returns null for brackets without an address. */
export function readLink(
  state: EditorState,
  node: SyntaxNode,
): InlineLink | null {
  if (node.name === "WikiLink") {
    return readWikiLink(state, node);
  }
  const url = node.getChild("URL");
  const [open, close] = node.getChildren("LinkMark");
  if (!url || !open || !close) {
    return null;
  }
  return {
    source: {
      address: state.sliceDoc(url.from, url.to).replace(/^<(.*)>$/, "$1"),
    },
    isPicture: node.name === "Image",
    label: { from: open.to, to: close.from },
  };
}

/** Names of the marks around a formatted text. */
const FORMAT_MARKS: Record<string, string> = {
  Emphasis: "EmphasisMark",
  StrongEmphasis: "EmphasisMark",
  Strikethrough: "StrikethroughMark",
  InlineCode: "CodeMark",
  Autolink: "LinkMark",
};

/** Returns the marks around a formatted text, or null for another node. */
export function listMarks(node: SyntaxNode): Span[] | null {
  const mark = FORMAT_MARKS[node.name];
  return mark ? node.getChildren(mark) : null;
}
