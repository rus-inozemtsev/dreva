/**
 * @see https://codemirror.net/examples/styling/
 * @see https://github.com/kenforthewin/atomic-editor#theming
 */
import { atomicMarkdownSyntax } from "@atomic-editor/editor";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";

/** Styles of the editor inside the page of a note. */
const THEME = EditorView.theme({
  "&": { fontSize: "inherit" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "inherit",
    lineHeight: "var(--leading-relaxed)",
  },
  ".cm-content": {
    padding: "0",
    outline: "none",
    minWidth: "0",
    minHeight: "calc(var(--spacing) * 80)",
    caretColor: "var(--foreground)",
  },
  ".cm-line": { padding: "0", overflowWrap: "anywhere" },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "var(--foreground)",
    borderLeftWidth: "2px",
  },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection":
    { backgroundColor: "var(--atomic-editor-selection-bg)" },
  ".cm-placeholder": { color: "var(--muted)" },
  ".cm-tooltip.cm-tooltip-autocomplete": {
    border: "1px solid var(--line)",
    borderRadius: "var(--control-radius)",
    backgroundColor: "var(--surface)",
    overflow: "hidden",
  },
  ".cm-tooltip.cm-tooltip-autocomplete > ul": { fontFamily: "inherit" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li": {
    padding: "0.25rem 0.75rem",
  },
  ".cm-tooltip-autocomplete ul li[aria-selected]": {
    backgroundColor: "var(--selected)",
    color: "inherit",
  },
});

/** Styles of the editor, of Markdown and of the code in its blocks. */
export const EDITOR_THEME: Extension = [THEME, atomicMarkdownSyntax];
