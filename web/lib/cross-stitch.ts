/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/d
 */

/** Half of the size of a cross, in cells of the pattern. */
const ARM = 0.32;

/** Width of the thread, in cells of the pattern. */
export const THREAD_WIDTH = 0.29;

/** Returns the path of one cross. */
export function drawCross(x: number, y: number): string {
  return `M${(x - ARM).toFixed(2)} ${(y - ARM).toFixed(2)}l.64 .64m0-.64l-.64 .64`;
}

/** Returns the path of all crosses that a letter marks in a row of a pattern. */
export function drawRow(row: string, y: number, mark: string): string {
  return [...row]
    .map((cell, x) => (cell === mark ? drawCross(x, y) : ""))
    .join("");
}
