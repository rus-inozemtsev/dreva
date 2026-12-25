/**
 * @see https://codemirror.net/docs/ref/#commands.insertNewline
 * @see https://codemirror.net/docs/ref/#state.Prec
 */
import { insertNewline } from "@codemirror/commands";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";

/** Start of a list item: the indent, the marker and the checkbox. */
const ITEM_START = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/;

/** Extension that moves a whole list item to the next line when the cursor is before its text. */
export const listEnter = Prec.highest(
  keymap.of([
    {
      key: "Enter",
      run(view) {
        const { doc, selection } = view.state;
        const { main } = selection;
        const line = doc.lineAt(main.head);
        const start = ITEM_START.exec(line.text)?.[0] ?? "";
        return main.empty &&
          main.head - line.from < start.length &&
          start.length < line.length
          ? insertNewline(view)
          : false;
      },
    },
  ]),
);
