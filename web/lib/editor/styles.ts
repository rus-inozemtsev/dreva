/**
 * @see https://codemirror.net/examples/styling/
 * @see https://lezer.codemirror.net/docs/ref/#highlight.classHighlighter
 */
import { markdownLanguage } from "@codemirror/lang-markdown";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { classHighlighter, tags } from "@lezer/highlight";

/** Styles of the Markdown syntax. */
const MARKDOWN_STYLES = HighlightStyle.define(
  [
    { tag: tags.heading, fontWeight: "600" },
    { tag: tags.strong, fontWeight: "700" },
    { tag: tags.emphasis, fontStyle: "italic" },
    { tag: tags.strikethrough, textDecoration: "line-through" },
    { tag: [tags.processingInstruction, tags.meta], color: "var(--muted)" },
  ],
  { scope: markdownLanguage },
);

/** Font of a code. */
const CODE_FONT = {
  fontFamily: "var(--font-mono, ui-monospace, monospace)",
  fontSize: "var(--text-sm)",
};

/** Line under a link. */
const LINK_LINE =
  "1px solid color-mix(in oklab, var(--foreground) 30%, transparent)";

/** Styles of the editor and of the text that it formats. */
const THEME = EditorView.theme({
  "&": { fontSize: "inherit" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "inherit",
    lineHeight: "var(--leading-relaxed)",
  },
  ".cm-content": {
    padding: "0",
    minHeight: "calc(var(--spacing) * 80)",
    caretColor: "var(--foreground)",
  },
  ".cm-line": { padding: "0" },
  ".cm-placeholder": { color: "var(--muted)" },
  ".cm-heading": { letterSpacing: "var(--tracking-tight)" },
  ".cm-heading-1": { fontSize: "var(--text-2xl)" },
  ".cm-heading-2": { fontSize: "var(--text-xl)" },
  ".cm-list-line": {
    paddingLeft: "calc(var(--spacing) * 6 * var(--list-depth))",
  },
  ".cm-list-marker": {
    display: "inline-block",
    boxSizing: "border-box",
    minWidth: "calc(var(--spacing) * 6)",
    marginLeft: "calc(var(--spacing) * -6)",
    paddingRight: "calc(var(--spacing) * 2)",
    textAlign: "right",
  },
  ".cm-task-marker": { paddingRight: "0", textAlign: "left" },
  ".cm-task-marker input": { verticalAlign: "text-bottom" },
  ".cm-quote": {
    borderLeft:
      "2px solid color-mix(in oklab, var(--foreground) 30%, transparent)",
    paddingLeft: "calc(var(--spacing) * 4)",
    color: "var(--muted)",
  },
  ".cm-rule": {
    display: "inline-block",
    width: "100%",
    borderTop: "1px solid var(--line)",
    verticalAlign: "middle",
  },
  ".cm-inline-code": {
    ...CODE_FONT,
    borderRadius: "var(--radius-sm)",
    backgroundColor: "var(--hover)",
    padding: "0 var(--spacing)",
  },
  ".cm-heading .cm-inline-code": { fontSize: "inherit" },
  ".cm-code-line": {
    ...CODE_FONT,
    backgroundColor: "var(--hover)",
    padding: "0 calc(var(--spacing) * 4)",
  },
  ".cm-code-first": {
    borderTopLeftRadius: "var(--panel-radius)",
    borderTopRightRadius: "var(--panel-radius)",
  },
  ".cm-code-last": {
    borderBottomLeftRadius: "var(--panel-radius)",
    borderBottomRightRadius: "var(--panel-radius)",
  },
  ".cm-properties": { ...CODE_FONT, color: "var(--muted)" },
  ".cm-properties *": { fontWeight: "inherit !important" },
  ".cm-note-link": { borderBottom: LINK_LINE, cursor: "pointer" },
  ".cm-note-link:hover": { borderColor: "var(--foreground)" },
  ".cm-missing-link": { borderBottomStyle: "dashed", color: "var(--muted)" },
  ".cm-picture img": {
    display: "inline-block",
    maxWidth: "100%",
    borderRadius: "var(--control-radius)",
  },
  ".cm-table": { whiteSpace: "normal", cursor: "text" },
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
export const EDITOR_STYLES: Extension = [
  THEME,
  syntaxHighlighting(MARKDOWN_STYLES),
  syntaxHighlighting(classHighlighter),
];
