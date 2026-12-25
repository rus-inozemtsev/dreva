/**
 * @see https://codemirror.net/docs/ref/#view.EditorView^inputHandler
 * @see https://spec.commonmark.org/0.31.2/#emphasis-and-strong-emphasis
 */
import { Prec } from "@codemirror/state";
import { EditorView } from "@codemirror/view";

/** Characters that mark an emphasis. */
const MARKS = new Set(["*", "_"]);

/** Sequence of marks. A sequence between spaces marks a list or stands for itself. */
const MARK_RUN = /(?<!\S)(?:\*+|_+)(?=\S)|(?<=\S)(?:\*+|_+)/g;

/** Returns the length of the sequence of a character at the end of a text. */
function measureRun(text: string, mark: string): number {
  let length = 0;
  while (text.at(-1 - length) === mark) {
    length += 1;
  }
  return length;
}

/**
 * Finds whether a typed mark is already in the text after the cursor.
 *
 * - finds the last opened emphasis before the cursor
 * - compares its marks with the marks next to the cursor
 */
export function isClosingMark(
  before: string,
  after: string,
  mark: string,
): boolean {
  if (!MARKS.has(mark) || !after.startsWith(mark)) {
    return false;
  }
  const typed = measureRun(before, mark);
  const runs = [
    ...before.slice(0, before.length - typed).matchAll(MARK_RUN),
  ].filter(([run]) => run.startsWith(mark));
  const opening = runs.length % 2 === 1 ? (runs.at(-1)?.[0].length ?? 0) : 0;
  return typed < opening;
}

/** Extension that moves the cursor over the closing marks of an emphasis when the user types them. */
export const closeEmphasis = Prec.highest(
  EditorView.inputHandler.of((view, from, to, text) => {
    const { state } = view;
    const line = state.doc.lineAt(from);
    const offset = from - line.from;
    if (
      from !== to ||
      state.readOnly ||
      !isClosingMark(line.text.slice(0, offset), line.text.slice(offset), text)
    ) {
      return false;
    }
    view.dispatch({ selection: { anchor: from + 1 }, userEvent: "select" });
    return true;
  }),
);
