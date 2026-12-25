/**
 * @see https://bun.com/docs/test/writing-tests
 */
import { expect, test } from "bun:test";
import { isClosingMark } from "@/lib/editor/emphasis";

test("finds the closing marks of an emphasis", () => {
  expect(isClosingMark("a **b", "**", "*")).toBe(true);
  expect(isClosingMark("a **b*", "*", "*")).toBe(true);
  expect(isClosingMark("*a* _b", "_ c", "_")).toBe(true);
  expect(isClosingMark("*a* **b", "**", "*")).toBe(true);
});

test("does not change the marks that open an emphasis", () => {
  expect(isClosingMark("*", "*", "*")).toBe(false);
  expect(isClosingMark("*a* *", "*", "*")).toBe(false);
  expect(isClosingMark("a", "b", "*")).toBe(false);
  expect(isClosingMark("a (b", ")", ")")).toBe(false);
});

test("skips the marks of a list and the marks between spaces", () => {
  expect(isClosingMark("* foo ", "**bar**", "*")).toBe(false);
  expect(isClosingMark("2 * 3 = **six", "**", "*")).toBe(true);
  expect(isClosingMark("2 * 3 = **six*", "*", "*")).toBe(true);
});
