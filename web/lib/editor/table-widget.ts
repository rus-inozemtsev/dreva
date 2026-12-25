/**
 * @see https://codemirror.net/docs/ref/#view.WidgetType
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/contenteditable
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event
 */
import { redo, undo } from "@codemirror/commands";
import { type EditorView, WidgetType } from "@codemirror/view";
import {
  placeCaret,
  readCaret,
  revealSyntax,
  showContents,
} from "@/lib/editor/cell-content";
import { isPlain, linkOf, openLink } from "@/lib/editor/links";
import { openTableMenu } from "@/lib/editor/table-menu";
import {
  type Alignment,
  emptyRow,
  escapeCell,
  insertCell,
  listCells,
  readRow,
  removeCell,
  replaceCell,
} from "@/lib/editor/table-text";

/** Row in the text of a table. */
export interface TableRow {
  /** Place of the row from the start of the table. */
  offset: number;
  text: string;
}

/** Editable part of a cell. */
const CELL_TEXT = "cm-atomic-table-cell-source";

/** Current contents of the shown tables. */
const shownTables = new WeakMap<HTMLElement, TableWidget>();

/** Table that is shown in place of its text. */
export class TableWidget extends WidgetType {
  /** Rows with cells: the header and the rows under it. */
  readonly rows: TableRow[];
  readonly columns: number;
  readonly #contents: string;

  constructor(
    readonly header: TableRow,
    readonly delimiters: TableRow,
    body: TableRow[],
    readonly alignments: Alignment[],
    readonly isReadOnly: boolean,
  ) {
    super();
    this.rows = [header, ...body];
    this.columns = listCells(header.text).length;
    this.#contents = JSON.stringify([this.rows, delimiters, isReadOnly]);
  }

  override eq(other: TableWidget): boolean {
    return other.#contents === this.#contents;
  }

  override toDOM(view: EditorView): HTMLElement {
    const box = document.createElement("div");
    box.className = "cm-atomic-table";
    const table = document.createElement("table");
    table.append(table.createTHead(), table.createTBody());
    box.append(table);
    listen(view, box);
    this.#show(view, box);
    return box;
  }

  override updateDOM(box: HTMLElement, view: EditorView): boolean {
    this.#show(view, box);
    return true;
  }

  override ignoreEvent(): boolean {
    return true;
  }

  /** Returns the cell at a place of the table and the place in its text. */
  findCell(offset: number): { row: number; column: number; caret: number } {
    const row = Math.max(
      this.rows.findLastIndex((item) => item.offset <= offset),
      0,
    );
    const { offset: start, text } = this.rows[row] ?? this.header;
    const cells = readRow(text).cells.slice(0, this.columns);
    const found = cells.findIndex(({ end }) => offset - start <= end);
    const column = found < 0 ? this.columns - 1 : found;
    const { from, to } = cells[column] ?? { from: 0, to: 0 };
    const caret = Math.min(Math.max(offset - start - from, 0), to - from);
    return { row, column, caret };
  }

  /**
   * Makes the shown table equal to the text.
   *
   * - adds and removes rows and cells
   * - changes only the cells with another text
   */
  #show(view: EditorView, box: HTMLElement): void {
    shownTables.set(box, this);
    const [head, body] =
      box.querySelectorAll<HTMLTableSectionElement>("thead, tbody");
    this.rows.forEach(({ text }, index) => {
      const section = index === 0 ? head : body;
      const place = index === 0 ? 0 : index - 1;
      const row = section?.rows[place] ?? section?.insertRow();
      if (row) {
        this.#showRow(view, row, listCells(text), index === 0 ? "th" : "td");
      }
    });
    while (body && body.rows.length > this.rows.length - 1) {
      body.deleteRow(-1);
    }
  }

  #showRow(
    view: EditorView,
    row: HTMLTableRowElement,
    texts: string[],
    tag: "th" | "td",
  ): void {
    for (let column = 0; column < this.columns; column += 1) {
      const cell = row.cells[column] ?? row.appendChild(createCell(tag));
      cell.style.textAlign = this.alignments[column] ?? "";
      const [source] = cell.children;
      if (!(source instanceof HTMLElement)) {
        continue;
      }
      source.contentEditable = this.isReadOnly ? "false" : "plaintext-only";
      const text = texts[column] ?? "";
      if (escapeCell(source.textContent ?? "").trim() !== text) {
        showContents(view, source, text, readCaret(source));
      }
    }
    while (row.cells.length > this.columns) {
      row.deleteCell(-1);
    }
  }
}

/** Creates an empty cell. */
function createCell(tag: "th" | "td"): HTMLTableCellElement {
  const cell = document.createElement(tag);
  const source = document.createElement("div");
  source.className = CELL_TEXT;
  source.spellcheck = true;
  cell.append(source);
  return cell;
}

/** Editable part of a cell and its place in the table. */
interface Place {
  source: HTMLElement;
  row: number;
  column: number;
}

/** Finds the cell around an element. */
function placeOf(target: EventTarget | null): Place | null {
  const cell =
    target instanceof Element
      ? target.closest<HTMLTableCellElement>("th, td")
      : null;
  const source = cell?.querySelector<HTMLElement>(`.${CELL_TEXT}`);
  const row = cell?.closest("tr");
  return source && row
    ? { source, row: row.rowIndex, column: cell?.cellIndex ?? 0 }
    : null;
}

/** Returns all cells of a shown table in the order of reading. */
function listSources(box: HTMLElement): HTMLElement[] {
  return [...box.querySelectorAll<HTMLElement>(`.${CELL_TEXT}`)];
}

/** Finds the editable part of a cell. */
function findSource(box: HTMLElement, row: number, column: number) {
  return box
    .querySelector("table")
    ?.rows[row]?.cells[column]?.querySelector<HTMLElement>(`.${CELL_TEXT}`);
}

/** Moves the focus to a cell and puts the cursor at its start or end. */
export function focusCell(
  box: HTMLElement,
  row: number,
  column: number,
  side: "start" | "end",
): boolean {
  const source = findSource(box, row, column);
  if (!source) {
    return false;
  }
  focusSource(source, side);
  return true;
}

/** Moves the focus to the cell at a place of the table. */
export function focusPlace(
  box: HTMLElement,
  table: TableWidget,
  offset: number,
): void {
  const { row, column, caret } = table.findCell(offset);
  const source = findSource(box, row, column);
  if (source) {
    source.focus();
    placeCaret(source, caret);
    revealSyntax(source);
  }
}

/** Moves the focus to the editable part of a cell. */
function focusSource(source: HTMLElement, side: "start" | "end"): void {
  source.focus();
  placeCaret(source, side === "start" ? 0 : (source.textContent?.length ?? 0));
  revealSyntax(source);
}

/** Changes a table and keeps the changes in the order of the text. */
function change(
  view: EditorView,
  box: HTMLElement,
  createChanges: (table: TableWidget) => PlacedChange[],
  findCaret?: (text: string) => number,
): void {
  const table = shownTables.get(box);
  if (!table || view.state.readOnly) {
    return;
  }
  const from = view.posAtDOM(box);
  const changes = view.state.changes(
    createChanges(table).map((item) => shift(item, from)),
  );
  if (changes.empty) {
    return;
  }
  const selection = findCaret && {
    anchor: from + findCaret(changes.apply(view.state.doc).sliceString(from)),
  };
  view.dispatch({ changes, selection, userEvent: "input.type" });
}

/** Change of one row or between the rows. */
interface PlacedChange {
  from: number;
  to?: number;
  insert: string;
}

/** Moves a change to another place of the text. */
function shift({ from, to = from, insert }: PlacedChange, offset: number) {
  return { from: from + offset, to: to + offset, insert };
}

/**
 * Saves the text of a cell to the note.
 *
 * - changes only this cell
 * - formats the text of the cell again and keeps the place of the cursor
 */
function saveCell(view: EditorView, box: HTMLElement, place: Place): void {
  const { source, row, column } = place;
  const text = source.textContent ?? "";
  const caret = readCaret(source);
  const value = escapeCell(text);
  const item = shownTables.get(box)?.rows[row];
  if (item && (listCells(item.text)[column] ?? "") !== value.trim()) {
    const changes = replaceCell(item.text, column, value.trim()).map((part) =>
      shift(part, item.offset),
    );
    const start = value.length - value.trimStart().length;
    const typed = escapeCell(text.slice(0, caret ?? undefined)).length;
    change(
      view,
      box,
      () => changes,
      (next) => {
        const [line = ""] = next.slice(item.offset).split("\n");
        const cell = readRow(line).cells[column];
        return cell
          ? item.offset +
              Math.min(cell.from + Math.max(typed - start, 0), cell.to)
          : 0;
      },
    );
  }
  showContents(
    view,
    source,
    value,
    caret === null ? null : escapeCell(text.slice(0, caret)).length,
  );
}

/** Adds an empty row under a row of the table. The row under the header is the first one. */
function addRow(view: EditorView, box: HTMLElement, above: number): void {
  change(view, box, ({ rows, delimiters, columns }) => {
    const { offset, text } = (above > 0 && rows[above]) || delimiters;
    const { doc } = view.state;
    const from = view.posAtDOM(box);
    const line = doc.lineAt(from + offset);
    const indent = line.text
      .slice(0, from + offset - line.from)
      .replace(/[^>\s]/g, " ");
    const lineEnd = text.endsWith("\r") ? "\r" : "";
    return [
      {
        from: line.to - from,
        insert: `\n${indent}${emptyRow(columns)}${lineEnd}`,
      },
    ];
  });
}

/** Removes a row under the header. */
function removeRow(view: EditorView, box: HTMLElement, row: number): void {
  change(view, box, ({ rows }) => {
    const from = view.posAtDOM(box);
    const line = view.state.doc.lineAt(from + (rows[row]?.offset ?? 0));
    return row > 0
      ? [{ from: line.from - from - 1, to: line.to - from, insert: "" }]
      : [];
  });
}

/** Changes every row of a table. */
function changeRows(
  view: EditorView,
  box: HTMLElement,
  createChanges: (text: string, isDelimiters: boolean) => PlacedChange[],
): void {
  change(view, box, ({ rows: [header, ...body], delimiters }) =>
    [header, delimiters, ...body].flatMap((row) =>
      row
        ? createChanges(row.text, row === delimiters).map((item) =>
            shift(item, row.offset),
          )
        : [],
    ),
  );
}

/** Shows the actions with the row and the column of a cell. */
function showMenu(
  view: EditorView,
  box: HTMLElement,
  { source, row, column }: Place,
  point: { x: number; y: number },
): void {
  const focus = (nextRow: number, nextColumn: number) => () =>
    focusCell(box, Math.max(nextRow, 0), Math.max(nextColumn, 0), "end");
  const addColumn = (index: number) => () =>
    changeRows(view, box, (text, isDelimiters) =>
      insertCell(text, index, isDelimiters ? "---" : ""),
    );
  const columns = shownTables.get(box)?.columns ?? 0;
  openTableMenu(view, source, point, {
    rowAbove: row > 0 && {
      run: () => addRow(view, box, row - 1),
      focus: focus(row, column),
    },
    rowBelow: {
      run: () => addRow(view, box, row),
      focus: focus(row + 1, column),
    },
    removeRow: row > 0 && {
      run: () => removeRow(view, box, row),
      focus: focus(row - 1, column),
    },
    columnLeft: { run: addColumn(column), focus: focus(row, column) },
    columnRight: { run: addColumn(column + 1), focus: focus(row, column + 1) },
    removeColumn: columns > 1 && {
      run: () => changeRows(view, box, (text) => removeCell(text, column)),
      focus: focus(row, column - 1),
    },
  });
}

/** Moves the cursor out of a table to the text above or under it. */
function leaveTable(
  view: EditorView,
  box: HTMLElement,
  isForward: boolean,
): void {
  const { doc } = view.state;
  const from = view.posAtDOM(box);
  const last = shownTables.get(box)?.rows.at(-1)?.offset ?? 0;
  const lineAfter = Math.max(
    doc.lineAt(from + last).to,
    doc.line(Math.min(doc.lineAt(from).number + 1, doc.lines)).to,
  );
  view.focus();
  view.dispatch({
    selection: {
      anchor: isForward
        ? Math.min(lineAfter + 1, doc.length)
        : Math.max(from - 1, 0),
    },
    scrollIntoView: true,
    userEvent: "select",
  });
}

/** Moves the focus to the next or to the previous cell. A move after the last cell adds a row. */
function moveInOrder(
  view: EditorView,
  box: HTMLElement,
  { source, row }: Place,
  isForward: boolean,
): void {
  const sources = listSources(box);
  const next = sources[sources.indexOf(source) + (isForward ? 1 : -1)];
  if (next) {
    focusSource(next, "end");
  } else if (isForward) {
    addRow(view, box, row);
    focusCell(box, row + 1, 0, "end");
  } else {
    leaveTable(view, box, false);
  }
}

/** Returns true if the cursor is in the first or in the last visible row of a cell. */
function isAtBorder(source: HTMLElement, isForward: boolean): boolean {
  const range = source.ownerDocument.getSelection()?.getRangeAt(0);
  const caret = range?.getClientRects()[0];
  if (!caret) {
    return true;
  }
  const area = source.getBoundingClientRect();
  return isForward
    ? area.bottom - caret.bottom < caret.height
    : caret.top - area.top < caret.height;
}

/**
 * Handles the keys inside a cell.
 *
 * - moves between the cells and out of the table
 * - undoes and repeats the changes of the note
 * - opens links and the menu of the table
 */
function pressKey(
  view: EditorView,
  box: HTMLElement,
  place: Place,
  event: KeyboardEvent,
): boolean {
  const { source, row, column } = place;
  const { key, shiftKey, altKey } = event;
  const isCommand = event.metaKey || event.ctrlKey;
  if (isCommand && !altKey && ["z", "y"].includes(key.toLowerCase())) {
    const isRedo = shiftKey || key.toLowerCase() === "y";
    changeHistory(view, source, isRedo);
    return true;
  }
  if (key === "Enter" && altKey) {
    const node = source.ownerDocument.getSelection()?.anchorNode;
    const link = linkOf(
      node instanceof Element ? node : (node?.parentElement ?? null),
    );
    if (link) {
      openLink(view, link);
    }
    return true;
  }
  if (key === "ContextMenu" || (key === "F10" && shiftKey)) {
    const { left, bottom } = source.getBoundingClientRect();
    showMenu(view, box, place, { x: left, y: bottom });
    return true;
  }
  if (isCommand || altKey) {
    return false;
  }
  if (key === "Tab" || key === "Enter") {
    moveInOrder(view, box, place, !shiftKey);
    return true;
  }
  if (key === "Escape") {
    source.blur();
    return true;
  }
  if (shiftKey) {
    return false;
  }
  if (key === "ArrowUp" || key === "ArrowDown") {
    const isForward = key === "ArrowDown";
    if (!isAtBorder(source, isForward)) {
      return false;
    }
    if (!focusCell(box, row + (isForward ? 1 : -1), column, "end")) {
      leaveTable(view, box, isForward);
    }
    return true;
  }
  if (key === "ArrowLeft" || key === "ArrowRight") {
    return moveSideways(view, box, source, key === "ArrowRight");
  }
  return false;
}

/** Moves the cursor from the edge of a cell to the neighbor cell. */
function moveSideways(
  view: EditorView,
  box: HTMLElement,
  source: HTMLElement,
  isForward: boolean,
): boolean {
  const selection = source.ownerDocument.getSelection();
  const edge = isForward ? (source.textContent?.length ?? 0) : 0;
  if (!selection?.isCollapsed || readCaret(source) !== edge) {
    return false;
  }
  const sources = listSources(box);
  const next = sources[sources.indexOf(source) + (isForward ? 1 : -1)];
  if (next) {
    focusSource(next, isForward ? "start" : "end");
  } else {
    leaveTable(view, box, isForward);
  }
  return true;
}

/** Returns the place in a new text after its last difference from the old text. */
function findChangeEnd(before: string, after: string): number {
  let same = 0;
  while (
    same < Math.min(before.length, after.length) &&
    before.at(-1 - same) === after.at(-1 - same)
  ) {
    same += 1;
  }
  return after.length - same;
}

/**
 * Undoes or repeats a change of the note.
 *
 * - puts the cursor after the change if it is in the same cell
 * - moves the cursor to another changed cell
 * - returns the focus to the text if the change is outside the table
 */
function changeHistory(
  view: EditorView,
  source: HTMLElement,
  isRedo: boolean,
): void {
  const box = source.closest<HTMLElement>(".cm-atomic-table");
  const before = source.textContent ?? "";
  (isRedo ? redo : undo)(view);
  const after = source.textContent ?? "";
  if (source.isConnected && after !== before) {
    placeCaret(source, findChangeEnd(before, after));
    revealSyntax(source);
    return;
  }
  const table = box?.isConnected && shownTables.get(box);
  const last = table ? table.rows.at(-1) : undefined;
  const offset = box ? view.state.selection.main.head - view.posAtDOM(box) : 0;
  if (
    box &&
    table &&
    last &&
    offset > 0 &&
    offset < last.offset + last.text.length
  ) {
    focusPlace(box, table, offset);
  } else {
    view.focus();
  }
}

/** Returns the link that a click opens. In a changeable table, a usual link opens only with its icon. */
function clickedLink(event: MouseEvent, isReadOnly: boolean) {
  const target = event.target instanceof Element ? event.target : null;
  const selector = isReadOnly
    ? "[data-link]"
    : ".cm-atomic-link-icon, .cm-atomic-wiki-link";
  return isPlain(event) ? linkOf(target?.closest(selector) ?? null) : null;
}

/** Adds the listeners of a table. */
function listen(view: EditorView, box: HTMLElement): void {
  /** Runs an action with the cell of an event if the table can be changed. */
  const inCell = (event: Event, action: (place: Place) => void) => {
    const place = placeOf(event.target);
    if (place && !view.state.readOnly) {
      action(place);
    }
  };
  let isComposing = false;
  box.addEventListener("compositionstart", () => {
    isComposing = true;
  });
  box.addEventListener("compositionend", (event) => {
    isComposing = false;
    inCell(event, (place) => saveCell(view, box, place));
  });
  box.addEventListener("input", (event) => {
    if (!isComposing) {
      inCell(event, (place) => saveCell(view, box, place));
    }
  });
  box.addEventListener("beforeinput", (event) => {
    const { inputType } = event;
    if (inputType === "historyUndo" || inputType === "historyRedo") {
      event.preventDefault();
      inCell(event, ({ source }) =>
        changeHistory(view, source, inputType === "historyRedo"),
      );
    } else if (["insertParagraph", "insertLineBreak"].includes(inputType)) {
      event.preventDefault();
    }
  });
  box.addEventListener("paste", (event) => {
    event.preventDefault();
    const text = event.clipboardData?.getData("text/plain") ?? "";
    inCell(event, () =>
      document.execCommand(
        "insertText",
        false,
        text.trim().replace(/\s+/g, " "),
      ),
    );
  });
  box.addEventListener("keydown", (event) => {
    if (event.isComposing) {
      return;
    }
    inCell(event, (place) => {
      if (pressKey(view, box, place, event)) {
        event.preventDefault();
      }
    });
  });
  for (const name of ["keyup", "mouseup", "focusin", "focusout"]) {
    box.addEventListener(name, (event) =>
      inCell(event, ({ source }) => revealSyntax(source)),
    );
  }
  box.addEventListener("mousedown", (event) => {
    if (clickedLink(event, view.state.readOnly)) {
      event.preventDefault();
      return;
    }
    inCell(event, ({ source }) => {
      if (event.target instanceof Node && !source.contains(event.target)) {
        event.preventDefault();
        focusSource(source, "end");
      }
    });
  });
  box.addEventListener("click", (event) => {
    const link = clickedLink(event, view.state.readOnly);
    if (link) {
      event.preventDefault();
      openLink(view, link);
    }
  });
  box.addEventListener("contextmenu", (event) =>
    inCell(event, (place) => {
      event.preventDefault();
      showMenu(view, box, place, { x: event.clientX, y: event.clientY });
    }),
  );
}
