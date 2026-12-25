/**
 * @see https://codemirror.net/examples/decoration/#block-widgets
 * @see https://codemirror.net/docs/ref/#view.EditorView^domEventHandlers
 * @see https://codemirror.net/docs/ref/#view.EditorView.moveVertically
 */
import { syntaxTree } from "@codemirror/language";
import {
  type ChangeSpec,
  EditorState,
  type Extension,
  Prec,
  type Range,
  StateField,
  type Text,
  type Transaction,
  type TransactionSpec,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  keymap,
} from "@codemirror/view";
import type { SyntaxNodeRef } from "@lezer/common";
import type { Span } from "@/lib/editor/inline";
import { emptyRow, listCells, readAlignments } from "@/lib/editor/table-text";
import {
  CELL_EVENT,
  focusCell,
  focusPlace,
  type TableRow,
  TableWidget,
} from "@/lib/editor/table-widget";

/** Nodes that can contain a table. */
const CONTAINERS = new Set([
  "Document",
  "Body",
  "Blockquote",
  "BulletList",
  "OrderedList",
  "ListItem",
]);

/** Event of a change that completes the table that the user has typed. */
const TABLE_EVENT = "input.table";

/** Table in the text of the note. */
interface PlacedTable {
  from: number;
  to: number;
  widget: TableWidget;
}

/** Reads a table and replaces its lines with a widget. */
function placeTable(
  state: EditorState,
  { node }: SyntaxNodeRef,
): Range<Decoration> | null {
  const { from } = state.doc.lineAt(node.from);
  const { to } = state.doc.lineAt(node.to);
  const readRows = (name: string): TableRow[] =>
    node.getChildren(name).map((row) => ({
      offset: row.from - from,
      text: state.sliceDoc(row.from, row.to),
    }));
  const [header] = readRows("TableHeader");
  const [delimiters] = readRows("TableDelimiter");
  if (!header || !delimiters || listCells(header.text).length === 0) {
    return null;
  }
  const widget = new TableWidget(
    header,
    delimiters,
    readRows("TableRow"),
    readAlignments(delimiters.text),
    state.readOnly,
  );
  return Decoration.replace({ widget, block: true }).range(from, to);
}

/** Tables of the note. */
interface TableState {
  shown: DecorationSet;
  /** Table that stays a text while the user types it. */
  typed: Span | null;
}

/** Returns true if the cursor is in a part of the text or at its edge. */
function hasCursor({ selection }: EditorState, { from, to }: Span): boolean {
  return from <= selection.main.head && selection.main.head <= to;
}

/** Finds the tables of the note. A table for which the check returns true stays a text. */
function findTables(
  state: EditorState,
  isTyped: (span: Span) => boolean,
): TableState {
  const ranges: Range<Decoration>[] = [];
  let typed: Span | null = null;
  syntaxTree(state).iterate({
    enter(node) {
      if (node.name === "Table") {
        const range = placeTable(state, node);
        if (range && isTyped(range)) {
          typed = { from: range.from, to: range.to };
        } else if (range) {
          ranges.push(range);
        }
        return false;
      }
      return CONTAINERS.has(node.name);
    },
  });
  return { shown: Decoration.set(ranges), typed };
}

/** Returns true if a set has a decoration that touches a part of the text. */
function touches(set: DecorationSet, { from, to }: Span): boolean {
  let isFound = false;
  set.between(from, to, () => {
    isFound = true;
    return false;
  });
  return isFound;
}

/**
 * Field with the tables of the note.
 *
 * - keeps a table as a text while the user types it
 * - shows the table when the cursor leaves it
 */
const tableField = StateField.define<TableState>({
  create: (state) => findTables(state, () => false),
  update(value, transaction) {
    const { state, startState, changes } = transaction;
    const { shown, typed } = value;
    const hasLeft = typed !== null && !hasCursor(state, typed);
    if (
      syntaxTree(state) === syntaxTree(startState) &&
      state.readOnly === startState.readOnly &&
      !transaction.docChanged &&
      !hasLeft
    ) {
      return value;
    }
    const isTyping =
      transaction.isUserEvent("input.type") ||
      transaction.isUserEvent("delete");
    const before = shown.map(changes);
    return findTables(
      state,
      (span) =>
        !state.readOnly &&
        !transaction.isUserEvent(TABLE_EVENT) &&
        hasCursor(state, span) &&
        (typed !== null || isTyping) &&
        !touches(before, span),
    );
  },
  provide: (field) => [
    EditorView.decorations.from(field, ({ shown }) => shown),
    EditorView.atomicRanges.of((view) => view.state.field(field).shown),
  ],
});

/** Adds the first empty row to the table that the user has typed and moves the cursor into it. */
function finishTable(view: EditorView): boolean {
  const { state } = view;
  const { typed } = state.field(tableField);
  const { main } = state.selection;
  if (!typed || !main.empty || main.head !== typed.to) {
    return false;
  }
  const line = state.doc.lineAt(typed.from);
  const start = line.text.search(/[^\s>]/);
  const row = emptyRow(listCells(line.text.slice(start)).length);
  const indent = line.text.slice(0, start);
  view.dispatch({
    changes: { from: typed.to, insert: `\n${indent}${row}` },
    selection: { anchor: typed.to + indent.length + 2 },
    userEvent: TABLE_EVENT,
  });
  return true;
}

/** Returns the tables that touch a part of the text. */
function tablesAt(
  state: EditorState,
  start: number,
  end = start,
): PlacedTable[] {
  const found: PlacedTable[] = [];
  state
    .field(tableField)
    .shown.between(Math.max(start, 0), end, (from, to, { spec }) => {
      found.push({ from, to, widget: spec.widget as TableWidget });
    });
  return found;
}

/** Returns the shown table of a view that has a cell at a place of the text. */
function tableElement(view: EditorView, { from }: PlacedTable) {
  return [
    ...view.contentDOM.querySelectorAll<HTMLElement>(".cm-atomic-table"),
  ].find((element) => view.posAtDOM(element) === from);
}

/** Moves the focus to the first or to the last row of a table. */
function enterTable(
  view: EditorView,
  table: PlacedTable,
  isForward: boolean,
  isAtEdge: boolean,
): boolean {
  view.dispatch({
    effects: EditorView.scrollIntoView(isForward ? table.from : table.to),
  });
  const element = tableElement(view, table);
  if (!element) {
    return false;
  }
  const { widget } = table;
  const row = isForward ? 0 : widget.rows.length - 1;
  const column = isForward || !isAtEdge ? 0 : widget.columns - 1;
  return focusCell(element, row, column, isForward ? "start" : "end");
}

/**
 * Creates a command that moves the cursor from the text into the next table.
 *
 * - finds the table under or above the line of the cursor
 * - skips a line that continues in the direction of the move
 */
function createEntry(isForward: boolean, isVertical: boolean) {
  return (view: EditorView): boolean => {
    const { state } = view;
    const { main } = state.selection;
    if (!main.empty || state.readOnly) {
      return false;
    }
    const { head } = main;
    const line = state.doc.lineAt(head);
    const table = tablesAt(state, line.from - 1, line.to + 1).find(
      ({ from, to }) =>
        isForward
          ? from === head || from === line.to + 1
          : to === head || to === line.from - 1,
    );
    if (!table) {
      return false;
    }
    if (head !== table.from && head !== table.to) {
      const isLeaving = isVertical
        ? isLastRow(view, isForward)
        : head === (isForward ? line.to : line.from);
      if (!isLeaving) {
        return false;
      }
    }
    return enterTable(view, table, isForward, !isVertical);
  };
}

/** Returns true if the cursor is in the last visible row of its line in a direction. */
function isLastRow(view: EditorView, isForward: boolean): boolean {
  const { main } = view.state.selection;
  const line = view.state.doc.lineAt(main.head);
  const { head } = view.moveVertically(main, isForward);
  return head === main.head || head < line.from || head > line.to;
}

/**
 * Creates a command that selects a table next to the cursor before its deletion.
 *
 * - works at the edge of the line next to the table
 * - keeps the line and the table apart
 */
function createSelection(isForward: boolean) {
  return (view: EditorView): boolean => {
    const { state } = view;
    const { main } = state.selection;
    if (!main.empty || state.readOnly) {
      return false;
    }
    const { head } = main;
    const table = tablesAt(state, head - 1, head + 1).find(({ from, to }) =>
      isForward
        ? from === head || from === head + 1
        : to === head || to === head - 1,
    );
    if (!table) {
      return false;
    }
    view.dispatch({
      selection: { anchor: table.from, head: table.to },
      userEvent: "select",
    });
    return true;
  };
}

/**
 * Finds the line breaks that a text needs next to a table.
 *
 * - finds the table that touches the cursor or the line above it
 * - returns the change that keeps the text outside the table
 */
export function findSeparation(state: EditorState): TransactionSpec | null {
  const { main } = state.selection;
  if (!main.empty || state.readOnly) {
    return null;
  }
  const { head } = main;
  const line = state.doc.lineAt(head);
  const isEmpty = line.text.trim() === "";
  for (const { from, to } of tablesAt(state, line.from - 1, line.to)) {
    if (to === head) {
      return createBreaks(to, "\n\n", to + 2);
    }
    if (from === head) {
      return createBreaks(from, "\n\n", from);
    }
    if (isEmpty && to === line.from - 1) {
      return createBreaks(line.from, "\n", line.from + 1);
    }
  }
  return null;
}

/** Creates a change that inserts line breaks and moves the cursor. */
function createBreaks(
  from: number,
  insert: string,
  anchor: number,
): TransactionSpec {
  return {
    changes: { from, insert },
    selection: { anchor },
    userEvent: "input.type",
  };
}

/** Adds the line breaks that a text needs next to a table. */
function separateFromTable(view: EditorView): void {
  const separation = findSeparation(view.state);
  if (separation) {
    view.dispatch(separation);
  }
}

/** Returns true if a key can type a text. */
function isTyping({ key, metaKey, ctrlKey }: KeyboardEvent): boolean {
  return (
    !metaKey &&
    !ctrlKey &&
    ([...key].length === 1 || ["Process", "Dead", "Unidentified"].includes(key))
  );
}

/** Returns true if the cursor is at the edge of a table. */
function isAtEdge({ state }: EditorView): boolean {
  const { main } = state.selection;
  return main.empty && tablesAt(state, main.head).length > 0;
}

/** Deletes the selected text if it contains a table, so that the typed text replaces it. */
function deleteSelectedTables(view: EditorView): void {
  const { state } = view;
  const { main } = state.selection;
  if (
    !main.empty &&
    !state.readOnly &&
    tablesAt(state, main.from, main.to).length > 0
  ) {
    view.dispatch(state.replaceSelection(""), { userEvent: "input.type" });
  }
}

/** Prepares the place of the cursor for a text that the user starts to type. */
function prepareForText(view: EditorView): void {
  deleteSelectedTables(view);
  separateFromTable(view);
}

/** Returns true if a line is empty or does not exist. */
function isBlank(text: Text, number: number): boolean {
  return (
    number < 1 || number > text.lines || text.line(number).text.trim() === ""
  );
}

/**
 * Finds the line breaks that keep a table apart from the text around it after a change.
 *
 * - divides the line that contains both the table and another text
 * - adds an empty line if the change has removed it
 */
function findLostBreaks(
  { startState, changes, newDoc }: Transaction,
  { from, to }: Span,
): ChangeSpec[] {
  const breaks: ChangeSpec[] = [];
  const start = changes.mapPos(from, 1);
  const end = changes.mapPos(to, -1);
  const first = newDoc.lineAt(start);
  const last = newDoc.lineAt(end);
  const { doc } = startState;
  if (newDoc.sliceString(first.from, start).trim() !== "") {
    breaks.push({ from: start, insert: "\n\n" });
  } else if (
    !isBlank(newDoc, first.number - 1) &&
    isBlank(doc, doc.lineAt(from).number - 1)
  ) {
    breaks.push({ from: first.from, insert: "\n" });
  }
  if (newDoc.sliceString(end, last.to).trim() !== "") {
    breaks.push({ from: end, insert: "\n\n" });
  } else if (
    !isBlank(newDoc, last.number + 1) &&
    isBlank(doc, doc.lineAt(to).number + 1)
  ) {
    breaks.push({ from: last.to, insert: "\n" });
  }
  return breaks;
}

/** Returns true if a change replaces a text inside a table. */
function changesInside({ changes }: Transaction, { from, to }: Span): boolean {
  let isInside = false;
  changes.iterChangedRanges((start, end) => {
    isInside ||= start < to && end > from;
  });
  return isInside;
}

/**
 * Keeps the tables apart from the text around them after a deletion, an insertion or a move of a line.
 *
 * - finds the tables next to the change
 * - cancels a move of a line into a table
 * - returns the removed line breaks to the text
 */
const keepApart = EditorState.transactionFilter.of((transaction) => {
  const isOutside =
    ["delete", "input", "move"].some((name) => transaction.isUserEvent(name)) &&
    !transaction.isUserEvent(CELL_EVENT) &&
    !transaction.isUserEvent(TABLE_EVENT);
  if (!transaction.docChanged || !isOutside) {
    return transaction;
  }
  const near = new Map<number, PlacedTable>();
  transaction.changes.iterChangedRanges((start, end) => {
    const { doc } = transaction.startState;
    const from = doc.lineAt(start).from - 1;
    const to = Math.min(doc.lineAt(end).to + 1, doc.length);
    for (const table of tablesAt(transaction.startState, from, to)) {
      near.set(table.from, table);
    }
  });
  const breaks: ChangeSpec[] = [];
  for (const table of near.values()) {
    if (!changesInside(transaction, table)) {
      breaks.push(...findLostBreaks(transaction, table));
    } else if (transaction.isUserEvent("move.line")) {
      return [];
    }
  }
  return breaks.length > 0
    ? [transaction, { changes: breaks, sequential: true }]
    : transaction;
});

/** Keeps the text that the user adds next to a table outside of it. */
const separation = Prec.highest(
  EditorView.domEventHandlers({
    keydown(event, view) {
      if (isTyping(event)) {
        prepareForText(view);
      }
      return false;
    },
    compositionstart(_event, view) {
      prepareForText(view);
      return false;
    },
    beforeinput(event, view) {
      if (!event.data || event.isComposing || !isAtEdge(view)) {
        return false;
      }
      event.preventDefault();
      separateFromTable(view);
      view.dispatch(view.state.replaceSelection(event.data), {
        userEvent: "input.type",
      });
      return true;
    },
    paste(_event, view) {
      separateFromTable(view);
      return false;
    },
  }),
);

/** Moves the focus to the cell in which the cursor has appeared, for example after an undo. */
const cursorInside = EditorView.updateListener.of(({ view, state }) => {
  const { main } = state.selection;
  if (!view.hasFocus || !main.empty || state.readOnly) {
    return;
  }
  const { head } = main;
  const table = tablesAt(state, head).find(
    ({ from, to }) => from < head && head < to,
  );
  const element = table && tableElement(view, table);
  if (element) {
    focusPlace(element, table.widget, head - table.from);
  }
});

/** Extension that shows the tables and lets the user change their cells in place. */
export const tables: Extension = [
  tableField,
  keepApart,
  separation,
  cursorInside,
  Prec.high(
    keymap.of([
      { key: "ArrowDown", run: createEntry(true, true) },
      { key: "ArrowUp", run: createEntry(false, true) },
      { key: "ArrowRight", run: createEntry(true, false) },
      { key: "ArrowLeft", run: createEntry(false, false) },
      { key: "Enter", run: finishTable },
      { key: "Backspace", run: createSelection(false) },
      { key: "Delete", run: createSelection(true) },
    ]),
  ),
];
