/**
 * @see https://codemirror.net/examples/decoration/#block-widgets
 * @see https://github.github.com/gfm/#tables-extension-
 */
import { syntaxTree } from "@codemirror/language";
import {
  type EditorState,
  type Range,
  StateField,
  type Transaction,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  WidgetType,
} from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import { listMarks, readLink } from "@/lib/editor/inline";
import { linkAttributes } from "@/lib/editor/links";
import { isTouched, reveal } from "@/lib/editor/reveal";

/** Tags of the formatted text. */
const TAGS: Record<string, string> = {
  Emphasis: "em",
  StrongEmphasis: "strong",
  Strikethrough: "del",
  InlineCode: "code",
};

/** Returns the alignment of each column. */
function readAlignments(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => {
      const mark = cell.trim();
      if (!mark.endsWith(":")) {
        return "";
      }
      return mark.startsWith(":") ? "center" : "right";
    });
}

/** Adds a formatted part of the text to an element. */
function render(
  parent: HTMLElement,
  state: EditorState,
  node: SyntaxNode,
  from = node.from,
  to = node.to,
): void {
  const marks = listMarks(node) ?? [];
  let position = from;
  const addText = (end: number) => {
    if (end > position) {
      parent.append(state.sliceDoc(position, end));
    }
  };
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.from < position || child.to > to) {
      continue;
    }
    addText(child.from);
    position = child.to;
    const { from: start, to: end } = child;
    if (marks.some((mark) => mark.from === start && mark.to === end)) {
      continue;
    }
    if (child.name === "Escape") {
      parent.append(state.sliceDoc(start + 1, end));
      continue;
    }
    const link = readLink(state, child);
    const element = document.createElement(TAGS[child.name] ?? "span");
    if (link) {
      const attributes = linkAttributes(state, link.source);
      for (const [name, value] of Object.entries(attributes)) {
        element.setAttribute(name, value);
      }
      render(element, state, child, link.label.from, link.label.to);
    } else {
      render(element, state, child);
    }
    parent.append(element);
  }
  addText(to);
}

/** Table in place of its text. A click on a cell puts the cursor into it. */
class TableWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly node: SyntaxNode,
    readonly state: EditorState,
  ) {
    super();
  }

  override eq(other: TableWidget): boolean {
    return other.text === this.text;
  }

  override get estimatedHeight(): number {
    return this.text.split("\n").length * 38;
  }

  override toDOM(view: EditorView): HTMLElement {
    const { node, state } = this;
    const box = document.createElement("div");
    box.className = "markdown cm-table";
    const table = box.appendChild(document.createElement("table"));
    const divider = node.getChild("TableDelimiter");
    const alignments = divider
      ? readAlignments(state.sliceDoc(divider.from, divider.to))
      : [];
    const rows = [
      ...node.getChildren("TableHeader"),
      ...node.getChildren("TableRow"),
    ];
    for (const row of rows) {
      const line = table.insertRow();
      const tag = row.name === "TableHeader" ? "th" : "td";
      for (const [index, { from, to, cell }] of listCells(
        row,
        alignments.length,
      ).entries()) {
        const element = line.appendChild(document.createElement(tag));
        element.style.textAlign = alignments[index] ?? "";
        element.dataset.offset = String((cell?.to ?? to) - node.from);
        if (cell) {
          render(element, state, cell, from, to);
        }
      }
    }
    box.addEventListener("mousedown", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (event.button !== 0 || target?.closest("[data-link]")) {
        return;
      }
      event.preventDefault();
      const offset =
        target?.closest<HTMLElement>("[data-offset]")?.dataset.offset;
      view.dispatch({
        selection: { anchor: view.posAtDOM(box) + Number(offset ?? 0) },
      });
      view.focus();
    });
    return box;
  }

  override ignoreEvent(event: Event): boolean {
    return event.type === "mousedown" && !isLink(event);
  }
}

/** Returns true if an event has happened on a link. */
function isLink({ target }: Event): boolean {
  return target instanceof Element && target.closest("[data-link]") !== null;
}

/** Returns the cells of a row. An empty cell has only its place. */
function listCells(row: SyntaxNode, count: number) {
  const cells: { from: number; to: number; cell: SyntaxNode | null }[] = [];
  let start = row.from;
  let cell: SyntaxNode | null = null;
  const add = (end: number) => {
    cells.push(
      cell
        ? { from: cell.from, to: cell.to, cell }
        : { from: start, to: start, cell },
    );
    start = end;
    cell = null;
  };
  for (let child = row.firstChild; child; child = child.nextSibling) {
    if (child.name === "TableCell") {
      cell = child;
    } else if (child.from > row.from) {
      add(child.to);
    } else {
      start = child.to;
    }
  }
  if (cell) {
    add(row.to);
  }
  while (cells.length < count) {
    cells.push({ from: row.to, to: row.to, cell: null });
  }
  return cells.slice(0, count);
}

/** Returns the tables without the cursor. A table inside a list or a quote stays a text. */
function buildTables(state: EditorState): DecorationSet {
  const tables: Range<Decoration>[] = [];
  syntaxTree(state).iterate({
    enter(ref) {
      const { name, from, to } = ref;
      if (name === "Document") {
        return true;
      }
      const isWhole =
        name === "Table" &&
        state.doc.lineAt(from).from === from &&
        state.doc.lineAt(to).to === to;
      if (isWhole && !isTouched(state, from, to)) {
        tables.push(
          Decoration.replace({
            widget: new TableWidget(state.sliceDoc(from, to), ref.node, state),
            block: true,
          }).range(from, to),
        );
      }
      return false;
    },
  });
  return Decoration.set(tables);
}

/** Returns true if a transaction can change the shown tables. */
function changesTables({ docChanged, startState, state }: Transaction) {
  return (
    docChanged ||
    startState.field(reveal) !== state.field(reveal) ||
    syntaxTree(startState) !== syntaxTree(state)
  );
}

/** Field with the tables in place of their texts. */
export const tables = StateField.define<DecorationSet>({
  create: buildTables,
  update: (value, transaction) =>
    changesTables(transaction) ? buildTables(transaction.state) : value,
  provide: (field) => EditorView.decorations.from(field),
});

/** Returns true if a table is shown in place of the text at a position. */
export function hasTable(state: EditorState, position: number): boolean {
  let isShown = false;
  state.field(tables).between(position, position, (from) => {
    isShown ||= from === position;
  });
  return isShown;
}
