/**
 * @see https://bun.com/docs/test/writing-tests
 * @see https://codemirror.net/docs/ref/#state.EditorState
 */
import { expect, test } from "bun:test";
import { EditorState } from "@codemirror/state";
import { noteLanguage } from "@/lib/editor/note-markdown";
import { findSeparation, tables } from "@/lib/editor/tables";

const TABLE = "| a | b |\n| :- | -: |\n|1|2   |";

/** Creates the state of an editor with a cursor. */
const createState = (doc: string, anchor: number) =>
  EditorState.create({
    doc,
    selection: { anchor },
    extensions: [noteLanguage(doc), tables],
  });

/** Types a text at the cursor in the same way as the editor. */
function type(doc: string, anchor: number, text: string): string {
  let state = createState(doc, anchor);
  const separation = findSeparation(state);
  if (separation) {
    state = state.update(separation).state;
  }
  return state.update(state.replaceSelection(text)).state.doc.toString();
}

test("keeps a text typed after the last table", () => {
  const separated = `${TABLE}\n\nend`;
  expect(type(TABLE, TABLE.length, "end")).toBe(separated);
  expect(type(`${TABLE}\n`, TABLE.length + 1, "end")).toBe(separated);
});

test("keeps a text typed before the first table", () => {
  expect(type(TABLE, 0, "start")).toBe(`start\n\n${TABLE}`);
});

test("does not add line breaks away from a table", () => {
  const doc = `${TABLE}\n\nen`;
  expect(type(doc, doc.length, "d")).toBe(`${doc}d`);
});

/** Applies a change of the user and returns the text. */
function change(
  doc: string,
  from: number,
  to: number,
  userEvent: string,
): string {
  const { state } = createState(doc, from).update({
    changes: { from, to },
    userEvent,
  });
  return state.doc.toString();
}

test("keeps a table apart from the text around it after a deletion", () => {
  const doc = `x\n\n${TABLE}\n\nend`;
  const after = 3 + TABLE.length;
  expect(change(doc, after, after + 1, "delete.backward")).toBe(doc);
  expect(change(doc, 1, 2, "delete.forward")).toBe(doc);
  expect(change(doc, 0, 3, "delete.selection")).toBe(`${TABLE}\n\nend`);
  expect(change(doc, 1, 3, "delete.selection")).toBe(doc);
  expect(change(doc, 3, after, "delete.selection")).toBe("x\n\n\n\nend");
});

test("does not change a text when the cursor moves", () => {
  const doc = `---\ntags: a\n---\n\n${TABLE}\n\n- text\n\n  [ ] task`;
  let state = createState(doc, 0);
  for (let anchor = 0; anchor <= doc.length; anchor += 1) {
    state = state.update({ selection: { anchor } }).state;
  }
  expect(state.doc.toString()).toBe(doc);
});
