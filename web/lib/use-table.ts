/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useMemo
 */
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { codeOf } from "@/lib/app-error";
import type { AppMessages } from "@/lib/app-messages";
import {
  type BaseFile,
  InvalidBaseError,
  parseBase,
  updateView,
  type View,
  type ViewChanges,
} from "@/lib/base-file";
import { InvalidPropertiesError, type PropertyValue } from "@/lib/front-matter";
import { saveProperty } from "@/lib/table-data";
import { errorText, useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";
import { currentNotes } from "@/lib/workspace";

/** Text of the file with its version. */
interface TableFile {
  content: string;
  version: string;
}

/** Open table with the actions that change it. */
export interface Table {
  /** Contents of the file. They are null if the file is not valid, and undefined until it is read. */
  base: BaseFile | null | undefined;
  view: View | undefined;
  /** Number of the shown view. */
  position: number;
  /** Number of the changes of the notes that the user has made in the table. */
  edits: number;
  error: string;
  showError: (error: unknown) => void;
  selectView: (index: number) => void;
  change: (changes: ViewChanges) => void;
  edit: (note: string, column: string, value: PropertyValue) => void;
}

/** Returns the text of an error of a table. */
function describeError(texts: AppMessages, error: unknown): string {
  if (error instanceof InvalidPropertiesError) {
    return texts.invalidProperties;
  }
  return codeOf(error) === "unsaved" ? texts.noteBusy : errorText(texts, error);
}

/** Reads the text of a table. Returns null if it is not valid. */
function readBase(text: string): BaseFile | null {
  try {
    return parseBase(text);
  } catch (error) {
    if (error instanceof InvalidBaseError) {
      return null;
    }
    throw error;
  }
}

/** Reads a table, follows its file and saves the changes of the user one after another. */
export function useTable(path: string, contents: Contents): Table {
  const texts = useTexts();
  const [file, setFile] = useState<TableFile | null>(null);
  const [viewIndex, setViewIndex] = useState(0);
  const [edits, setEdits] = useState(0);
  const [error, setError] = useState("");
  const latestFile = useRef<TableFile | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const content = file?.content;
  const base = useMemo(
    () => (content === undefined ? undefined : readBase(content)),
    [content],
  );
  const view = base?.views[viewIndex] ?? base?.views[0];
  const position = view && base ? base.views.indexOf(view) : 0;

  /** Runs an action and shows its error. */
  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(describeError(texts, cause));
    }
  };

  const showFile = (next: TableFile) => {
    latestFile.current = next;
    setFile((current) => (current?.version === next.version ? current : next));
  };

  const readFile = async () => showFile(await currentNotes().vault.read(path));

  const reload = useEffectEvent(() => {
    queue.current = queue.current.then(() => run(readFile));
  });

  useEffect(() => reload(), [path, contents]);

  const change = (changes: ViewChanges) => {
    queue.current = queue.current.then(() =>
      run(async () => {
        const current = latestFile.current;
        if (!current) {
          return;
        }
        const next = updateView(current.content, position, changes);
        const { vault } = currentNotes();
        try {
          const version = await vault.write(path, next, current.version);
          showFile({ content: next, version });
        } catch (cause) {
          if (codeOf(cause) !== "changed") {
            throw cause;
          }
          await readFile();
          setError(texts.tableChanged);
        }
      }),
    );
  };

  const edit = (note: string, column: string, value: PropertyValue) =>
    void run(async () => {
      try {
        await saveProperty(currentNotes(), note, column, value);
      } finally {
        setEdits((count) => count + 1);
      }
    });

  return {
    base,
    view,
    position,
    edits,
    error,
    showError: (cause) => setError(describeError(texts, cause)),
    selectView: setViewIndex,
    change,
    edit,
  };
}
