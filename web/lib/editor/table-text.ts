/**
 * @see https://github.github.com/gfm/#tables-extension-
 * @see https://codemirror.net/docs/ref/#state.ChangeSpec
 */

/** Alignment of a column. */
export type Alignment = "" | "left" | "center" | "right";

/** Change of a text. */
export interface TextChange {
  from: number;
  to: number;
  insert: string;
}

/** Cell in the text of a row. */
interface Cell {
  /** Place between the vertical bars. */
  start: number;
  end: number;
  /** Place of the contents without the spaces around them. */
  from: number;
  to: number;
}

/** Text of a row divided into cells. */
interface Row {
  cells: Cell[];
  /** True if the row starts with a vertical bar. */
  isOpened: boolean;
  /** True if the row ends with a vertical bar. */
  isClosed: boolean;
  /** Place after the last visible character. */
  end: number;
}

/** Vertical bar without a backslash before it, with all previous characters. */
const BAR = /^(?:\\[\s\S]|[^\\|])*\|/;

/** Vertical bar, or any character with a backslash before it. */
const ESCAPABLE = /\\[\s\S]|\|/g;

/** Backslash at the end that has no pair. */
const OPEN_ESCAPE = /(?<!\\)(?:\\\\)*\\$/;

/** Divides the text of a row into cells. */
export function readRow(text: string): Row {
  const end = text.trimEnd().length;
  let position = text.length - text.trimStart().length;
  const isOpened = text[position] === "|";
  if (isOpened) {
    position += 1;
  }
  const cells: Cell[] = [];
  let isClosed = false;
  while (position < end) {
    const part = BAR.exec(text.slice(position, end))?.[0];
    const stop = part ? position + part.length - 1 : end;
    const contents = text.slice(position, stop);
    const isEmpty = contents.trim() === "";
    const from = isEmpty
      ? Math.min(position + 1, stop)
      : position + contents.length - contents.trimStart().length;
    cells.push({
      start: position,
      end: stop,
      from,
      to: isEmpty ? from : from + contents.trim().length,
    });
    isClosed = part !== undefined;
    position = stop + 1;
  }
  return { cells, isOpened, isClosed, end };
}

/** Returns the contents of the cells of a row. */
export function listCells(text: string): string[] {
  return readRow(text).cells.map(({ from, to }) => text.slice(from, to));
}

/** Returns the alignment of each column from the second row of a table. */
export function readAlignments(delimiters: string): Alignment[] {
  return listCells(delimiters).map((cell) => {
    if (cell.endsWith(":")) {
      return cell.startsWith(":") ? "center" : "right";
    }
    return cell.startsWith(":") ? "left" : "";
  });
}

/** Turns a typed text into the contents of a cell: one line with a backslash before each vertical bar. */
export function escapeCell(text: string): string {
  return text
    .replace(/[\r\n\t]+/g, " ")
    .replace(ESCAPABLE, (match) => (match === "|" ? "\\|" : match));
}

/**
 * Returns the changes that replace the contents of one cell.
 *
 * - changes only the place of the cell
 * - keeps the contents apart from the vertical bars
 * - adds the missing cells to a short row
 * - closes a row whose last cell becomes empty
 */
export function replaceCell(
  row: string,
  index: number,
  value: string,
): TextChange[] {
  const { cells, isOpened, isClosed, end } = readRow(row);
  const cell = cells[index];
  const isEmptyRow = isOpened && cells.length === 0;
  if (!cell) {
    const missing = "  |".repeat(index - cells.length);
    const insert = `${isClosed || isEmptyRow ? "" : " |"}${missing} ${value} |`;
    return [{ from: end, to: end, insert }];
  }
  const { from, to } = cell;
  const isFilling = from === to && value !== "";
  const before = isFilling && row[from - 1] === "|" ? " " : "";
  const isLast = index === cells.length - 1;
  const closing = isLast && !isClosed && value === "" ? "|" : "";
  const after =
    row[to] === "|" && (isFilling || OPEN_ESCAPE.test(value)) ? " " : closing;
  const change = { from, to, insert: `${before}${value}${after}` };
  return isOpened || index > 0
    ? [change]
    : [{ from: cell.start, to: cell.start, insert: "| " }, change];
}

/** Returns the text of an empty row. */
export function emptyRow(columns: number): string {
  return `|${"  |".repeat(columns)}`;
}

/** Returns the change that adds a cell to a row before a column. A row without that column stays as it is. */
export function insertCell(
  row: string,
  index: number,
  value: string,
): TextChange[] {
  const { cells, isOpened, isClosed, end } = readRow(row);
  const next = cells[index];
  if (next) {
    const insert = `${isOpened || index > 0 ? "" : "|"} ${value} |`;
    return [{ from: next.start, to: next.start, insert }];
  }
  return index === cells.length
    ? [{ from: end, to: end, insert: `${isClosed ? "" : " |"} ${value} |` }]
    : [];
}

/** Returns the changes that remove a cell from a row. */
export function removeCell(row: string, index: number): TextChange[] {
  const { cells, isOpened, isClosed } = readRow(row);
  const cell = cells[index];
  if (!cell) {
    return [];
  }
  const isLast = index === cells.length - 1 && !isClosed;
  const change = isLast
    ? { from: cell.start, to: cell.end, insert: "" }
    : { from: cell.start, to: cell.end + 1, insert: "" };
  const [first] = cells;
  return isOpened || !first
    ? [change]
    : index === 0
      ? [{ ...change, insert: "|" }]
      : [{ from: first.start, to: first.start, insert: "| " }, change];
}
