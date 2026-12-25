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
import {
  Compartment,
  EditorState,
  type Extension,
  Transaction,
} from "@codemirror/state";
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
import { listEnter } from "@/lib/editor/list-enter";
import { type NoteContext, noteContext } from "@/lib/editor/note-context";
import { noteLanguage } from "@/lib/editor/note-markdown";
import { pictures } from "@/lib/editor/pictures";
import { properties } from "@/lib/editor/properties";
import { tables } from "@/lib/editor/tables";
import { EDITOR_THEME } from "@/lib/editor/theme";
import { wikiLinks } from "@/lib/editor/wiki-links";
import type { LinkSource } from "@/lib/note-links";

/** Extension that divides a text into lines only at line feeds and removes carriage returns from pasted text. */
const KEEP_CARRIAGE_RETURNS: Extension = [
  EditorState.lineSeparator.of("\n"),
  EditorView.clipboardInputFilter.of((pasted) =>
    pasted.replace(/\r\n?/g, "\n"),
  ),
];

/** Extension that forbids all changes of the user while the note is open for reading. */
const KEEP_WHILE_READING = EditorState.changeFilter.of(
  ({ startState }) => !startState.readOnly,
);

/** Byte order mark at the start of a text. */
const BYTE_ORDER_MARK = /^\ufeff?/;

/**
 * Replaces the text of the editor with a text from the file.
 *
 * - changes only the part that differs, so that the cursor and the focus stay
 * - does not add the change to the history
 */
function takeText(view: EditorView, text: string): void {
  const current = view.state.doc.toString();
  const shorter = Math.min(current.length, text.length);
  let from = 0;
  while (from < shorter && current[from] === text[from]) {
    from += 1;
  }
  let same = 0;
  while (
    same < shorter - from &&
    current.at(-1 - same) === text.at(-1 - same)
  ) {
    same += 1;
  }
  if (current !== text) {
    view.dispatch({
      changes: {
        from,
        to: current.length - same,
        insert: view.state.toText(text.slice(from, text.length - same)),
      },
      annotations: Transaction.addToHistory.of(false),
      filter: false,
    });
  }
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
  text: string;
  /** Number of the text from the file. The editor takes the text again when it changes. */
  revision: number;
  label: string;
  hint: string;
  /** True if the note is open only for reading. */
  isReading: boolean;
  /** True if the editor takes the focus when it opens. */
  takesFocus: boolean;
  /** Titles that are suggested in links. */
  listTitles: () => string[];
  onChange: (text: string) => void;
  /** Runs when the cursor moves to another line and when the editor loses the focus or closes. */
  onLeaveLine: () => void;
}

/**
 * Markdown editor that formats the text in place.
 *
 * - suggests titles after two opening brackets
 * - takes the focus when the reading ends
 */
export function Editor({
  text,
  revision,
  label,
  hint,
  isReading,
  takesFocus,
  listTitles,
  isMissing,
  openLink: onOpenLink,
  loadPicture: onLoadPicture,
  tableActions,
  onChange,
  onLeaveLine,
}: EditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView>(null);
  const [mark = ""] = BYTE_ORDER_MARK.exec(text) ?? [];

  const change = useEffectEvent((next: string) => onChange(next));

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
        options: listTitles().map((title) => ({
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
        doc: text.slice(mark.length),
        extensions: [
          history(),
          KEEP_CARRIAGE_RETURNS,
          KEEP_WHILE_READING,
          drawSelection(),
          dropCursor(),
          indentOnInput(),
          closeBrackets(),
          BRACKETS,
          listEnter,
          startAsteriskList,
          closeEmphasis,
          extendEmphasisPair,
          autoCloseCodeFence,
          noteLanguage(text),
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
              change(`${mark}${update.state.doc.toString()}`);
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

  const takeFile = useEffectEvent((view: EditorView) =>
    takeText(view, text.slice(mark.length)),
  );

  useEffect(() => {
    if (viewRef.current) {
      takeFile(viewRef.current);
    }
  }, [revision]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.readOnly === isReading) {
      return;
    }
    view.dispatch({
      effects: readingMode.reconfigure(readOnlyExtension(isReading)),
    });
    if (!isReading) {
      view.focus();
    }
  }, [isReading]);

  return <div ref={ref} />;
}
