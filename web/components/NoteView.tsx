/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event
 */
"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import useSWR from "swr";
import { Icon } from "@/components/Icon";
import { Preview } from "@/components/Preview";
import { ToolButton } from "@/components/ToolButton";
import { ApiError, load } from "@/lib/api";
import { flattenTree } from "@/lib/folders";
import { focusedTreeItem } from "@/lib/list-keys";
import { errorText, type Messages } from "@/lib/messages";
import type { NoteSession } from "@/lib/note-session";
import { useShortcuts } from "@/lib/shortcuts";
import { OUTLINE_BUTTON, TOOL_BUTTON } from "@/lib/styles";
import type { Backlink, Folder, NoteSummary } from "@/lib/types";

const Editor = dynamic(
  () => import("@/components/Editor").then((module) => module.Editor),
  { ssr: false },
);

/** Indentation of one level of the folder list. */
const INDENT = "\u00a0\u00a0\u00a0";

/** Properties of the open note. */
interface NoteViewProps {
  session: NoteSession;
  folders: Folder[];
  notes: NoteSummary[];
  texts: Messages["workspace"];
  isEditing: boolean;
  onToggleEditing: () => void;
  onOpen: (id: string) => void;
  onOpenTitle: (title: string, folderId: string | null) => void;
  /** Handles a change of the title or the folder. */
  onChanged: () => void;
  onRemove: () => void;
}

/** Saves a text as a file on the computer of the visitor. */
function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/[/\\:]/g, "-")}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

/** Open note: the title, the folder, the text and the notes that link to it. */
export function NoteView({
  session,
  folders,
  notes,
  texts,
  isEditing,
  onToggleEditing,
  onOpen,
  onOpenTitle,
  onChanged,
  onRemove,
}: NoteViewProps) {
  const { note, draft, state, revision } = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
    session.getSnapshot,
  );
  const [title, setTitle] = useState(note.title);
  const [error, setError] = useState("");
  const { data } = useSWR<{ backlinks: Backlink[] }>(
    `/api/notes/${note.id}`,
    load,
  );
  const backlinks = data?.backlinks ?? [];

  /** Runs a change and shows its error. */
  const run = async (change: () => Promise<unknown>) => {
    setError("");
    try {
      await change();
    } catch (cause) {
      setError(errorText(texts, cause instanceof ApiError ? cause.code : ""));
    }
  };

  const rename = () => {
    const next = title.trim();
    if (!next) {
      setTitle(note.title);
    } else if (next !== note.title) {
      void run(async () => {
        await session.change({ title: next });
        onChanged();
      });
    }
  };

  const titleRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLSelectElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /** Moves the focus to the editor or to the rendered text. */
  const focusContent = () => {
    const content = contentRef.current;
    (content?.querySelector<HTMLElement>(".cm-content") ?? content)?.focus();
  };

  useShortcuts({
    toggleEditing: () => {
      if (focusedTreeItem()?.kind === "folder") {
        return false;
      }
      onToggleEditing();
      contentRef.current?.focus();
    },
    rename: () => titleRef.current?.select(),
    move: () => folderRef.current?.focus(),
    remove: onRemove,
  });

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (session.isDirty) {
        void session.flush();
        event.preventDefault();
      }
    };
    const flush = () => {
      if (document.visibilityState === "hidden") {
        void session.flush();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("visibilitychange", flush);
      void session.flush();
    };
  }, [session]);

  const status = {
    saved: texts.saved,
    saving: texts.saving,
    failed: texts.saveFailed,
    conflict: "",
  }[state];

  return (
    <article className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4">
      <div className="-mx-2 flex items-center sm:gap-1">
        <label className={`min-w-0 ${TOOL_BUTTON}`}>
          <Icon name="folder" />
          <select
            ref={folderRef}
            aria-label={texts.folder}
            value={note.folderId ?? ""}
            onChange={(event) => {
              const folderId = event.target.value || null;
              void run(async () => {
                await session.change({ folderId });
                onChanged();
              });
            }}
            className="field-sizing-content max-w-24 cursor-pointer sm:max-w-40 appearance-none truncate bg-transparent outline-none focus-visible:underline"
          >
            <option value="">{texts.noFolder}</option>
            {flattenTree(folders).map(({ folder, depth }) => (
              <option key={folder.id} value={folder.id}>
                {INDENT.repeat(depth)}
                {folder.name}
              </option>
            ))}
          </select>
        </label>
        <span
          role="status"
          className={`mr-auto min-w-0 flex-1 truncate px-1 text-sm sm:px-2 ${state === "failed" ? "text-danger" : "text-muted"}`}
        >
          {status}
        </span>
        <ToolButton
          icon={isEditing ? "read" : "edit"}
          label={isEditing ? texts.read : texts.edit}
          shortcut="toggleEditing"
          hasLabel
          onClick={onToggleEditing}
        />
        <ToolButton
          icon="download"
          label={texts.export}
          onClick={() => downloadText(note.title, draft)}
        />
        <ToolButton
          icon="trash"
          label={texts.remove}
          shortcut="remove"
          onClick={onRemove}
        />
      </div>
      <input
        ref={titleRef}
        value={title}
        maxLength={200}
        aria-label={texts.title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={rename}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            focusContent();
          }
        }}
        className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none"
      />

      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {state === "conflict" && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 text-sm rounded-panel border border-danger/40 p-4"
        >
          <p className="w-full">{texts.changedElsewhere}</p>
          <button
            type="button"
            onClick={() => void run(() => session.resolve(true))}
            className={OUTLINE_BUTTON}
          >
            {texts.keepMine}
          </button>
          <button
            type="button"
            onClick={() => void run(() => session.resolve(false))}
            className={OUTLINE_BUTTON}
          >
            {texts.takeOther}
          </button>
        </div>
      )}

      <div ref={contentRef} tabIndex={-1} className="outline-none">
        {isEditing ? (
          <Editor
            key={revision}
            initialText={draft}
            label={note.title}
            hint={texts.placeholder}
            titles={notes
              .filter(({ id }) => id !== note.id)
              .map((other) => other.title)}
            onChange={(text) => session.edit(text)}
          />
        ) : (
          <Preview
            content={draft}
            notes={notes}
            onOpenTitle={(target) => onOpenTitle(target, note.folderId)}
          />
        )}
      </div>

      {backlinks.length > 0 && (
        <section className="mt-6 border-t border-line pt-4 text-sm">
          <h2 className="text-sm text-muted">{texts.backlinks}</h2>
          <ul className="mt-2 space-y-1">
            {backlinks.map(({ id, title: source }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onOpen(id)}
                  className="text-left text-danger outline-none hover:underline focus-visible:underline"
                >
                  {source}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
