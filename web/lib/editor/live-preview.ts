/**
 * @see https://codemirror.net/examples/decoration/
 * @see https://codemirror.net/docs/ref/#language.syntaxTree
 * @see https://github.com/lezer-parser/markdown
 */
import { syntaxTree } from "@codemirror/language";
import type { EditorState, Extension, Line, Range } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  type EditorView,
  ViewPlugin,
  type ViewUpdate,
  type WidgetType,
} from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import { listMarks, readLink, type Span } from "@/lib/editor/inline";
import { linkAttributes, linkOpening } from "@/lib/editor/links";
import {
  hasCursor,
  isTouched,
  reveal,
  revealSyntax,
} from "@/lib/editor/reveal";
import { hasTable, tables } from "@/lib/editor/tables";
import {
  MarkerWidget,
  PictureWidget,
  RuleWidget,
  TaskWidget,
} from "@/lib/editor/widgets";
import { measureFrontMatter } from "@/lib/markdown";

/** Decoration that hides a part of the text. */
const HIDDEN = Decoration.replace({});

/** Decoration of a line between two parts of a note. */
const RULE = Decoration.replace({ widget: new RuleWidget() });

/** Decoration of a code inside a line. */
const INLINE_CODE = Decoration.mark({ class: "cm-inline-code" });

/** Place of a line in a list. */
interface ListLine {
  depth: number;
  /** End of the marker or of the indent before the text. */
  textStart: number;
  /** Bullet, number or checkbox on the first line of an item. */
  marker: WidgetType | null;
  /** Start of the marker with the spaces before it. */
  markerStart: number;
}

/** Visible text with the decorations that it receives. */
class Painter {
  readonly #decorations: Range<Decoration>[] = [];
  readonly #lists = new Map<number, ListLine>();

  constructor(
    readonly state: EditorState,
    readonly visible: Span,
  ) {}

  /** Adds a decoration to a part of the text. */
  mark(decoration: Decoration, from: number, to: number): void {
    if (to > from) {
      this.#decorations.push(decoration.range(from, to));
    }
  }

  /** Hides a part of the text. A part with several lines stays visible. */
  hide({ from, to }: Span): void {
    if (to <= this.state.doc.lineAt(from).to) {
      this.mark(HIDDEN, from, to);
    }
  }

  /** Adds a class to the start of a line. */
  paintLine(line: Line, className: string, style = ""): void {
    this.#decorations.push(
      Decoration.line({
        class: className,
        attributes: style ? { style } : {},
      }).range(line.from),
    );
  }

  /** Returns the visible lines of a part of the text. */
  *linesOf({ from, to }: Span): Generator<Line> {
    const { doc } = this.state;
    const end = Math.min(to, this.visible.to);
    let line = doc.lineAt(Math.min(Math.max(from, this.visible.from), to));
    while (true) {
      yield line;
      if (line.to >= end || line.number === doc.lines) {
        return;
      }
      line = doc.line(line.number + 1);
    }
  }

  /** Remembers the place of a line in a list. An inner list replaces the outer one. */
  placeInList(line: Line, place: ListLine): void {
    this.#lists.set(line.from, place);
  }

  /** Returns all decorations. */
  finish(): DecorationSet {
    for (const [start, place] of this.#lists) {
      const { depth, marker, markerStart, textStart } = place;
      const line = this.state.doc.lineAt(start);
      this.paintLine(line, "cm-list-line", `--list-depth: ${depth}`);
      if (!hasCursor(this.state, markerStart, textStart)) {
        this.mark(
          marker ? Decoration.replace({ widget: marker }) : HIDDEN,
          markerStart,
          textStart,
        );
      }
    }
    return Decoration.set(this.#decorations, true);
  }
}

/** Moves a position over the spaces after it. */
function skipSpace(state: EditorState, position: number, limit = 1): number {
  const line = state.doc.lineAt(position);
  const [space = ""] =
    /^[ \t]*/.exec(line.text.slice(position - line.from)) ?? [];
  return position + Math.min(space.length, limit);
}

/** Paints a heading and hides its marks on a line without the cursor. */
function paintHeading(painter: Painter, node: SyntaxNode, level: string): void {
  const { state } = painter;
  for (const line of painter.linesOf(node)) {
    painter.paintLine(line, `cm-heading cm-heading-${level}`);
  }
  if (!node.name.startsWith("ATX") || isTouched(state, node.from, node.to)) {
    return;
  }
  const [open, close] = node.getChildren("HeaderMark");
  if (open) {
    painter.hide({ from: open.from, to: skipSpace(state, open.to, Infinity) });
  }
  if (close) {
    painter.hide(close);
  }
}

/** Returns the number of lists around an item. */
function depthOf(item: SyntaxNode): number {
  let depth = 1;
  for (let node = item.parent; node; node = node.parent) {
    if (node.name === "ListItem") {
      depth += 1;
    }
  }
  return depth;
}

/** Returns the widget of the marker of a list item and the end of the marker, or null while the marker is not complete. */
function readMarker(
  { state }: Painter,
  item: SyntaxNode,
  mark: SyntaxNode,
): { marker: WidgetType; end: number } | null {
  const end = skipSpace(state, mark.to);
  if (end === mark.to) {
    return null;
  }
  const task = item.getChild("Task");
  const box = task?.getChild("TaskMarker");
  if (task && box) {
    const isDone = state.sliceDoc(box.from, box.to) !== "[ ]";
    const label = state.sliceDoc(box.to, task.to).trim();
    return {
      marker: new TaskWidget(isDone, label),
      end: skipSpace(state, box.to),
    };
  }
  const isNumber = item.parent?.name === "OrderedList";
  const text = isNumber ? state.sliceDoc(mark.from, mark.to) : "•";
  return { marker: new MarkerWidget(text), end };
}

/**
 * Finds the places of the lines of a list item.
 *
 * - replaces the marker on the first line
 * - hides the indent of the other lines
 */
function paintItem(painter: Painter, item: SyntaxNode): void {
  const { state } = painter;
  const mark = item.getChild("ListMark");
  const marker = mark && readMarker(painter, item, mark);
  if (!mark || !marker) {
    return;
  }
  const depth = depthOf(item);
  const first = state.doc.lineAt(mark.from);
  const before = first.text.slice(0, mark.from - first.from);
  const [space = ""] = /[ \t]*$/.exec(before) ?? [];
  const indent = skipSpace(state, mark.to) - first.from;
  for (const line of painter.linesOf(item)) {
    if (line.from === first.from) {
      painter.placeInList(line, {
        depth,
        marker: marker.marker,
        markerStart: mark.from - space.length,
        textStart: marker.end,
      });
    } else {
      painter.placeInList(line, {
        depth,
        marker: null,
        markerStart: line.from,
        textStart: skipSpace(state, line.from, indent),
      });
    }
  }
}

/** Paints a quote and hides its marks on the lines without the cursor. */
function paintQuote(painter: Painter, node: SyntaxNode): void {
  for (const line of painter.linesOf(node)) {
    painter.paintLine(line, "cm-quote");
  }
}

/** Hides the mark of a quote on a line without the cursor. */
function paintQuoteMark(painter: Painter, node: SyntaxNode): void {
  const { state } = painter;
  const line = state.doc.lineAt(node.from);
  if (!isTouched(state, line.from, line.to)) {
    painter.hide({ from: node.from, to: skipSpace(state, node.to) });
  }
}

/** Paints a block of code and hides its fences if the cursor is outside. */
function paintCode(painter: Painter, node: SyntaxNode): void {
  const { state } = painter;
  const { doc } = state;
  const first = doc.lineAt(node.from);
  const last = doc.lineAt(node.to);
  for (const line of painter.linesOf(node)) {
    const start = line.from === first.from ? " cm-code-first" : "";
    const end = line.from === last.from ? " cm-code-last" : "";
    painter.paintLine(line, `cm-code-line${start}${end}`);
  }
  if (node.name === "FencedCode" && !isTouched(state, node.from, node.to)) {
    painter.hide({ from: node.from, to: first.to });
    const [, close] = node.getChildren("CodeMark");
    if (close) {
      painter.hide(close);
    }
  }
}

/** Shows a link without its address, or a picture. */
function paintLink(painter: Painter, node: SyntaxNode): void {
  const { state } = painter;
  const link = readLink(state, node);
  if (!link || isTouched(state, node.from, node.to)) {
    return;
  }
  const { source, label, isPicture } = link;
  if (isPicture) {
    const widget = new PictureWidget(
      source,
      state.sliceDoc(label.from, label.to),
    );
    painter.mark(Decoration.replace({ widget }), node.from, node.to);
    return;
  }
  if (label.from === label.to) {
    return;
  }
  painter.hide({ from: node.from, to: label.from });
  painter.hide({ from: label.to, to: node.to });
  painter.mark(
    Decoration.mark({ attributes: linkAttributes(state, source) }),
    label.from,
    label.to,
  );
}

/** Shows an address in the text as a link. */
function paintAddress(painter: Painter, node: SyntaxNode): void {
  const { state } = painter;
  const { from, to, parent } = node;
  if (parent?.name === "Link" || parent?.name === "Image") {
    return;
  }
  if (!isTouched(state, from, to)) {
    const text = state.sliceDoc(from, to);
    const address = /^www\./i.test(text) ? `https://${text}` : text;
    painter.mark(
      Decoration.mark({ attributes: linkAttributes(state, { address }) }),
      from,
      to,
    );
  }
}

/** Adds the decorations of a node. Returns false if its content needs no decorations. */
function paintNode(painter: Painter, node: SyntaxNode): boolean {
  const { state } = painter;
  const { name, from, to } = node;
  const [, level] = /^(?:ATX|Setext)Heading(\d)$/.exec(name) ?? [];
  if (level) {
    paintHeading(painter, node, level);
    return true;
  }
  const marks = listMarks(node);
  if (marks) {
    if (name === "InlineCode") {
      painter.mark(INLINE_CODE, from, to);
    }
    if (!isTouched(state, from, to)) {
      marks.forEach((mark) => painter.hide(mark));
    }
    return true;
  }
  switch (name) {
    case "Table":
      return !hasTable(state, from);
    case "ListItem":
      paintItem(painter, node);
      return true;
    case "Blockquote":
      paintQuote(painter, node);
      return true;
    case "QuoteMark":
      paintQuoteMark(painter, node);
      return true;
    case "FencedCode":
    case "CodeBlock":
      paintCode(painter, node);
      return false;
    case "HorizontalRule":
      if (!isTouched(state, from, to)) {
        painter.mark(RULE, from, to);
      }
      return false;
    case "Escape":
      if (!isTouched(state, from, to)) {
        painter.hide({ from, to: from + 1 });
      }
      return false;
    case "Link":
    case "Image":
    case "WikiLink":
      paintLink(painter, node);
      return name === "Link";
    case "URL":
      paintAddress(painter, node);
      return false;
    default:
      return true;
  }
}

/** Returns the end of the properties of the note. */
function propertiesEnd(state: EditorState): number {
  return /^\ufeff?---[ \t]*$/.test(state.doc.line(1).text)
    ? measureFrontMatter(state.doc.toString())
    : 0;
}

/** Returns the decorations of the visible text. The properties of the note stay a text. */
function paint({ state, visibleRanges }: EditorView): DecorationSet {
  const visible = {
    from: visibleRanges[0]?.from ?? 0,
    to: visibleRanges.at(-1)?.to ?? 0,
  };
  const painter = new Painter(state, visible);
  const start = propertiesEnd(state);
  if (start > 0) {
    for (const line of painter.linesOf({ from: 0, to: start - 1 })) {
      painter.paintLine(line, "cm-properties");
    }
  }
  syntaxTree(state).iterate({
    ...visible,
    enter: (ref) =>
      ref.name === "Document" ||
      (ref.from >= start && paintNode(painter, ref.node)),
  });
  return painter.finish();
}

/** Plugin that decorates the visible text. */
const decorator = ViewPlugin.define(
  (view) => ({
    decorations: paint(view),
    update({
      docChanged,
      viewportChanged,
      startState,
      state,
      view,
    }: ViewUpdate) {
      if (
        docChanged ||
        viewportChanged ||
        startState.field(reveal) !== state.field(reveal) ||
        syntaxTree(startState) !== syntaxTree(state)
      ) {
        this.decorations = paint(view);
      }
    },
  }),
  { decorations: ({ decorations }) => decorations },
);

/** Extension that formats Markdown in place and shows its syntax only at the cursor. */
export const livePreview: Extension = [
  revealSyntax,
  tables,
  decorator,
  linkOpening,
];
