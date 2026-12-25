/**
 * @see https://codemirror.net/docs/guide/
 * @see https://github.com/kenforthewin/atomic-editor#low-level-composition
 * @see https://codemirror.net/examples/config/#dynamic-configuration
 * @see https://codemirror.net/examples/autocompletion/
 * @see https://codemirror.net/docs/ref/#state.EditorState^lineSeparator
 */
"use client";

import {
  autoCloseCodeFence,
  extendEmphasisPair,
  inlinePreview,
  readOnlyExtension,
  startAsteriskList,
} from "@atomic-editor/editor";
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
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
import { markdownKeymap, markdownLanguage } from "@codemirror/lang-markdown";
import { indentOnInput } from "@codemirror/language";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  drawSelection,
  dropCursor,
  EditorView,
  keymap,
  placeholder,
} from "@codemirror/view";
import { useEffect, useEffectEvent, useRef } from "react";
import { closeEmphasis } from "@/lib/editor/emphasis";
import { openLinkKey } from "@/lib/editor/links";
import { type NoteContext, noteContext } from "@/lib/editor/note-context";
import { noteLanguage } from "@/lib/editor/note-markdown";
import { pictures } from "@/lib/editor/pictures";
import { properties } from "@/lib/editor/properties";
import { tables } from "@/lib/editor/tables";
import { EDITOR_THEME } from "@/lib/editor/theme";
import { wikiLinks } from "@/lib/editor/wiki-links";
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

/** Place of the reading mode in the settings of the editor. */
const readingMode = new Compartment();

/** Pairs of characters that the editor closes. */
const BRACKETS = markdownLanguage.data.of({
  closeBrackets: { brackets: ["(", "[", "{", "'", '"', "*", "_", "`"] },
});

/** Returns the number of the line with the cursor. */
const lineOf = ({ doc, selection }: EditorState) =>
  doc.lineAt(selection.main.head).number;

/** Properties of the editor. */
interface EditorProps extends NoteContext {
  initialText: string;
  label: string;
  hint: string;
  /** True if the note is open only for reading. */
  isReading: boolean;
  /** True if the editor takes the focus when it opens. */
  takesFocus: boolean;
  /** Titles that are suggested in links. */
  titles: string[];
  onChange: (text: string) => void;
  /** Runs when the cursor moves to another line and when the editor loses the focus or closes. */
  onLeaveLine: () => void;
}

/** Markdown editor that formats the text in place and suggests titles after two opening brackets. */
export function Editor({
  initialText,
  label,
  hint,
  isReading,
  takesFocus,
  titles,
  isMissing,
  openLink: onOpenLink,
  loadPicture: onLoadPicture,
  tableActions,
  onChange,
  onLeaveLine,
}: EditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView>(null);

  const change = useEffectEvent((text: string) => onChange(text));

  const leaveLine = useEffectEvent(() => onLeaveLine());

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
          drawSelection(),
          dropCursor(),
          indentOnInput(),
          closeBrackets(),
          BRACKETS,
          startAsteriskList,
          closeEmphasis,
          extendEmphasisPair,
          autoCloseCodeFence,
          noteLanguage(initialText),
          noteContext.of({
            isMissing: (source) => checkMissing(source),
            openLink: (source) => openLink(source),
            loadPicture: (source) => loadPicture(source),
            tableActions,
          }),
          inlinePreview({
            onLinkClick: (address) => openLink({ address }),
          }),
          wikiLinks,
          pictures,
          tables,
          properties,
          readingMode.of(readOnlyExtension(isReading)),
          autocompletion({
            override: [(context) => suggest(context)],
            icons: false,
          }),
          keymap.of([
            openLinkKey,
            ...completionKeymap,
            ...closeBracketsKeymap,
            ...historyKeymap,
            ...markdownKeymap,
            indentWithTab,
            ...defaultKeymap,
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
          EDITOR_THEME,
        ],
      }),
    });
    if (takesFocus) {
      view.focus();
    }
    return view;
  });

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const view = create(ref.current);
    viewRef.current = view;
    return () => {
      leaveLine();
      view.destroy();
    };
  }, []);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readingMode.reconfigure(readOnlyExtension(isReading)),
    });
  }, [isReading]);

  return <div ref={ref} />;
}
