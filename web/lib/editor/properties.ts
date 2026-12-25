/**
 * @see https://codemirror.net/examples/decoration/
 */
import type { Extension, Text } from "@codemirror/state";
import { StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView } from "@codemirror/view";
import { measureProperties } from "@/lib/editor/note-markdown";

/** Line of the properties. */
const PROPERTY_LINE = Decoration.line({ class: "cm-properties" });

/** Finds the lines of the properties. */
function decorate(text: Text): DecorationSet {
  const count = measureProperties(text);
  return Decoration.set(
    Array.from({ length: count }, (_item, index) =>
      PROPERTY_LINE.range(text.line(index + 1).from),
    ),
  );
}

/** Extension that marks the properties at the start of a note. */
export const properties: Extension = StateField.define<DecorationSet>({
  create: ({ doc }) => decorate(doc),
  update: (value, { docChanged, newDoc }) =>
    docChanged ? decorate(newDoc) : value,
  provide: (field) => EditorView.decorations.from(field),
});
