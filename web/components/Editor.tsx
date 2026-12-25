/**
 * @see https://codemirror.net/docs/guide/
 * @see https://codemirror.net/examples/autocompletion/
 * @see https://codemirror.net/docs/ref/#state.EditorState^lineSeparator
 */
"use client";

import {
  autocompletion,
  type CompletionContext,
  type CompletionResult,
  completionKeymap,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap, placeholder } from "@codemirror/view";
import { useEffect, useEffectEvent, useRef } from "react";
import { livePreview } from "@/lib/editor/live-preview";
import { type NoteContext, noteContext } from "@/lib/editor/note-context";
import { noteMarkdown } from "@/lib/editor/note-markdown";
import { EDITOR_STYLES } from "@/lib/editor/styles";
import { keepInPlace, type TextPoint } from "@/lib/editor/text-point";
import type { LinkSource } from "@/lib/note-links";

/**
 * Returns the extensions that keep carriage returns inside a text.
 *
 * - divides the text into lines only at line feeds
 * - removes carriage returns from pasted text
 */
function keepCarriageReturns(text: string): Extension {
  return text.includes("\r")
    ? [
        EditorState.lineSeparator.of("\n"),
        EditorView.clipboardInputFilter.of((pasted) =>
          pasted.replace(/\r\n?/g, "\n"),
        ),
      ]
    : [];
}

/** Returns the number of the line with the cursor. */
const lineOf = ({ doc, selection }: EditorState) =>
  doc.lineAt(selection.main.head).number;

/** Properties of the editor. */
interface EditorProps extends NoteContext {
  initialText: string;
  label: string;
  hint: string;
  /** If false, takes the focus only when no other element has it. */
  takesFocus: boolean;
  /** Titles that are suggested in links. */
  titles: string[];
  /** Returns the place that the user has clicked to start the editing. */
  onTakePoint: () => TextPoint | null;
  onChange: (text: string) => void;
  /** Runs when the cursor moves to another line and when the editor loses the focus or closes. */
  onLeaveLine: () => void;
}

/** Markdown editor that formats the text in place and suggests titles after two opening brackets. */
export function Editor({
  initialText,
  label,
  hint,
  takesFocus,
  titles,
  isMissing,
  openLink: onOpenLink,
  loadPicture: onLoadPicture,
  onTakePoint,
  onChange,
  onLeaveLine,
}: EditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  const change = useEffectEvent((text: string) => onChange(text));

  const leaveLine = useEffectEvent(() => onLeaveLine());

  const takePoint = useEffectEvent(() => onTakePoint());

  const checkMissing = useEffectEvent((source: LinkSource) =>
    isMissing(source),
  );

  const openLink = useEffectEvent((source: LinkSource) => onOpenLink(source));

  const loadPicture = useEffectEvent((source: LinkSource) =>
    onLoadPicture(source),
  );

  const suggest = useEffectEvent(
    (context: CompletionContext): CompletionResult | null => {
      const match = context.matchBefore(/\[\[[^[\]|#\n]*$/);
      if (!match) {
        return null;
      }
      return {
        from: match.from + 2,
        validFor: /^[^[\]|#\n]*$/,
        options: titles.map((title) => ({
          label: title,
          apply(view, _completion, from, to) {
            const isClosed = view.state.sliceDoc(to, to + 2) === "]]";
            view.dispatch({
              changes: { from, to, insert: isClosed ? title : `${title}]]` },
              selection: { anchor: from + title.length + 2 },
              userEvent: "input.complete",
            });
          },
        })),
      };
    },
  );

  const create = useEffectEvent((parent: HTMLElement) => {
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: initialText,
        extensions: [
          history(),
          keepCarriageReturns(initialText),
          noteMarkdown,
          livePreview,
          noteContext.of({
            isMissing: (source) => checkMissing(source),
            openLink: (source) => openLink(source),
            loadPicture: (source) => loadPicture(source),
          }),
          autocompletion({
            override: [(context) => suggest(context)],
            icons: false,
          }),
          keymap.of([
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          placeholder(hint),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            "aria-label": label,
            spellcheck: "true",
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              change(update.state.doc.toString());
            }
            const hasLeftLine =
              lineOf(update.state) !== lineOf(update.startState);
            if (hasLeftLine || (update.focusChanged && !update.view.hasFocus)) {
              leaveLine();
            }
          }),
          EDITOR_STYLES,
        ],
      }),
    });
    const point = takePoint();
    if (point) {
      keepInPlace(view, point);
      view.focus();
    } else if (takesFocus || document.activeElement === document.body) {
      view.focus();
    }
    return view;
  });

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const view = create(ref.current);
    return () => {
      leaveLine();
      view.destroy();
    };
  }, []);

  return <div ref={ref} />;
}
