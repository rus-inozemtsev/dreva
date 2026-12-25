/**
 * @see https://lezer.codemirror.net/docs/ref/#common.Tree
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/createTreeWalker
 */
import type { EditorView } from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import { readLink, type Slice } from "@/lib/editor/inline";
import { linkAttributes, wikiLinkClass } from "@/lib/editor/links";
import { noteMarkdown } from "@/lib/editor/note-markdown";
import { showPicture } from "@/lib/editor/pictures";

/** Class of a formatted part with hidden syntax. */
const FORMAT = "cm-cell-format";

/** Class of the formatted parts whose syntax is visible. */
const ACTIVE = "active";

/** Classes of the formatted text. */
const CLASSES: Record<string, string> = {
  Emphasis: "cm-atomic-em",
  StrongEmphasis: "cm-atomic-strong",
  Strikethrough: "cm-atomic-strike",
  Highlight: "cm-atomic-highlight",
  InlineCode: "cm-atomic-inline-code",
  Autolink: "",
};

/** Names of the hidden parts of a formatted text. */
const SYNTAX = new Set([
  "EmphasisMark",
  "StrikethroughMark",
  "HighlightMark",
  "CodeMark",
  "LinkMark",
]);

/** Escaped vertical bar with its place in the groups. */
const ESCAPED_BAR = /(\\\|)/;

/** Creates an element with a class and a text. */
function createPart(className: string, text = ""): HTMLElement {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

/** Creates a hidden part of the text. */
const createMark = (text: string) => createPart("cm-atomic-mark", text);

/** Creates an escaped character with a hidden backslash. */
function createEscape(character: string): HTMLElement {
  const part = createPart(FORMAT);
  part.append(createMark("\\"), character);
  return part;
}

/** Text of a cell that is being shown. */
interface CellText {
  view: EditorView;
  slice: Slice;
}

/** Adds a text in which the backslashes before the vertical bars are hidden. */
function addText(parent: HTMLElement, text: string): void {
  for (const part of text.split(ESCAPED_BAR)) {
    if (part) {
      parent.append(part === "\\|" ? createEscape("|") : part);
    }
  }
}

/** Creates a link or a picture. Its text keeps all characters of the source. */
function createLink(cell: CellText, node: SyntaxNode): HTMLElement | null {
  const { view, slice } = cell;
  const link = readLink(slice, node);
  if (!link) {
    return null;
  }
  const { source, label } = link;
  const part = createPart(FORMAT);
  if (link.isPicture) {
    const box = createPart("cm-cell-picture");
    box.contentEditable = "false";
    showPicture(box, view, source, "");
    part.append(createMark(slice(node.from, node.to)), box);
    return part;
  }
  const isWiki = node.name === "WikiLink";
  const text = createPart(
    isWiki ? wikiLinkClass(view.state, source) : "cm-atomic-link",
  );
  for (const [name, value] of Object.entries(linkAttributes(source))) {
    (isWiki ? text : part).setAttribute(name, value);
  }
  if (node.name === "Link") {
    addChildren(text, cell, node, label.from, label.to);
  } else {
    addText(text, slice(label.from, label.to));
  }
  part.append(
    createMark(slice(node.from, label.from)),
    text,
    createMark(slice(label.to, node.to)),
  );
  if (!isWiki) {
    const icon = createPart("cm-atomic-link-icon");
    icon.contentEditable = "false";
    part.append(icon);
  }
  return part;
}

/** Creates a part of the text from its syntax. */
function createNode(cell: CellText, node: SyntaxNode): HTMLElement | null {
  const { slice } = cell;
  if (SYNTAX.has(node.name)) {
    return createMark(slice(node.from, node.to));
  }
  if (node.name === "Escape") {
    return createEscape(slice(node.from + 1, node.to));
  }
  const className = CLASSES[node.name];
  if (className === undefined) {
    return createLink(cell, node);
  }
  const part = createPart(`${FORMAT} ${className}`);
  addChildren(part, cell, node, node.from, node.to);
  return part;
}

/** Adds the parts of a node between two places of the text. */
function addChildren(
  parent: HTMLElement,
  cell: CellText,
  node: SyntaxNode,
  from: number,
  to: number,
): void {
  let position = from;
  for (let child = node.firstChild; child; child = child.nextSibling) {
    const part =
      child.from >= position && child.to <= to ? createNode(cell, child) : null;
    if (part) {
      addText(parent, cell.slice(position, child.from));
      parent.append(part);
      position = child.to;
    }
  }
  addText(parent, cell.slice(position, to));
}

/** Creates the formatted contents of a cell. The text of the result is equal to the source. */
export function createContents(view: EditorView, text: string): HTMLElement {
  const contents = document.createElement("div");
  const source = `|${text}|\n|-|`;
  const slice: Slice = (from, to) => source.slice(from, to);
  const node = noteMarkdown.language.parser.parse(source).topNode;
  const cell = node
    .getChild("Table")
    ?.getChild("TableHeader")
    ?.getChild("TableCell");
  if (cell) {
    addText(contents, slice(1, cell.from));
    addChildren(contents, { view, slice }, cell, cell.from, cell.to);
    addText(contents, slice(cell.to, text.length + 1));
  } else {
    contents.textContent = text;
  }
  return contents;
}

/** Shows the syntax of the parts around the cursor and hides it in the other parts of a cell. */
export function revealSyntax(source: HTMLElement): void {
  const selection = source.ownerDocument.getSelection();
  const isInside =
    source.ownerDocument.activeElement === source &&
    source.contains(selection?.anchorNode ?? null);
  for (const part of source.querySelectorAll(`.${FORMAT}`)) {
    part.classList.toggle(
      ACTIVE,
      isInside && part.contains(selection?.anchorNode ?? null),
    );
  }
}

/** Returns the place of the cursor in the text of a cell, or null if the cursor is elsewhere. */
export function readCaret(source: HTMLElement): number | null {
  const selection = source.ownerDocument.getSelection();
  if (!selection?.focusNode || !source.contains(selection.focusNode)) {
    return null;
  }
  const range = source.ownerDocument.createRange();
  range.selectNodeContents(source);
  range.setEnd(selection.focusNode, selection.focusOffset);
  return range.toString().length;
}

/** Puts the cursor at a place of the text of a cell. */
export function placeCaret(source: HTMLElement, offset: number): void {
  const walker = source.ownerDocument.createTreeWalker(
    source,
    NodeFilter.SHOW_TEXT,
  );
  let rest = offset;
  let node = walker.nextNode();
  while (node && rest > (node.textContent?.length ?? 0)) {
    rest -= node.textContent?.length ?? 0;
    node = walker.nextNode();
  }
  const selection = source.ownerDocument.getSelection();
  if (node) {
    selection?.collapse(node, rest);
  } else {
    selection?.selectAllChildren(source);
    selection?.collapseToEnd();
  }
}

/**
 * Shows the text of a cell.
 *
 * - keeps the elements if the format has not changed
 * - keeps the place of the cursor
 */
export function showContents(
  view: EditorView,
  source: HTMLElement,
  text: string,
  caret: number | null,
): void {
  const contents = createContents(view, text);
  for (const part of source.querySelectorAll(`.${ACTIVE}`)) {
    part.classList.remove(ACTIVE);
  }
  if (contents.innerHTML !== source.innerHTML) {
    source.replaceChildren(...contents.childNodes);
    if (caret !== null) {
      placeCaret(source, caret);
    }
  }
  revealSyntax(source);
}
