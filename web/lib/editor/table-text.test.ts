import { expect, test } from "bun:test";
import {
  emptyRow,
  escapeCell,
  insertCell,
  listCells,
  readAlignments,
  removeCell,
  replaceCell,
  type TextChange,
} from "@/lib/editor/table-text";

/** Applies changes to a text. */
function apply(text: string, changes: TextChange[]): string {
  return changes.reduceRight(
    (result, { from, to, insert }) =>
      result.slice(0, from) + insert + result.slice(to),
    text,
  );
}

test("divides a row into cells", () => {
  expect(listCells("| a | b |")).toEqual(["a", "b"]);
  expect(listCells("  a|b c\r")).toEqual(["a", "b c"]);
  expect(listCells("| a \\| b | |  |")).toEqual(["a \\| b", "", ""]);
  expect(listCells("| a \\\\| b |")).toEqual(["a \\\\", "b"]);
  expect(listCells("|")).toEqual([]);
});

test("reads the alignment of the columns", () => {
  expect(readAlignments("| --- | :-- | :-: | --: |")).toEqual([
    "",
    "left",
    "center",
    "right",
  ]);
});

test("changes one cell and keeps the rest of the row", () => {
  const change = (row: string, index: number, value: string) =>
    apply(row, replaceCell(row, index, value));
  expect(change("|a  |   b   | c|\r", 1, "new")).toBe("|a  |   new   | c|\r");
  expect(change("|  | b |", 0, "a")).toBe("| a | b |");
  expect(change("||b|", 0, "a")).toBe("| a |b|");
  expect(change("| a | b |", 0, "")).toBe("|  | b |");
  expect(change("|a|b|", 0, "a\\")).toBe("|a\\ |b|");
  expect(change("a | b", 0, "")).toBe("|  | b");
  expect(change("a | b", 1, "c")).toBe("a | c");
  expect(change("| a |", 2, "c")).toBe("| a |  | c |");
  expect(change("a | b", 2, "c")).toBe("a | b | c |");
});

test("puts a backslash before a vertical bar once", () => {
  expect(escapeCell("a|b \\| c\nd")).toBe("a\\|b \\| c d");
});

test("adds and removes columns", () => {
  const add = (row: string, index: number) =>
    apply(row, insertCell(row, index, ""));
  const remove = (row: string, index: number) =>
    apply(row, removeCell(row, index));
  for (const row of ["| a | b |", "a | b", "|a|b|", "| a | b"]) {
    for (const index of [0, 1, 2]) {
      const cells = ["a", "b"];
      cells.splice(index, 0, "");
      expect(listCells(add(row, index))).toEqual(cells);
    }
    expect(listCells(remove(row, 0))).toEqual(["b"]);
    expect(listCells(remove(row, 1))).toEqual(["a"]);
    expect(remove(row, 0)).toContain("|");
    expect(remove(row, 1)).toContain("|");
  }
  expect(add("| a |", 3)).toBe("| a |");
  expect(listCells(emptyRow(3))).toEqual(["", "", ""]);
});

test("closes a row whose last cell becomes empty", () => {
  expect(apply("| a | b", replaceCell("| a | b", 1, ""))).toBe("| a | |");
  expect(apply("|", replaceCell("|", 0, "new"))).toBe("| new |");
  expect(apply("|a|b", removeCell("|a|b", 1))).toBe("|a|");
});
