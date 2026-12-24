/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useRef, useState, useSyncExternalStore } from "react";
import { Backlinks } from "@/components/Backlinks";
import { FileTitle } from "@/components/FileTitle";
import { NoteChoices } from "@/components/NoteChoices";
import { NoteText } from "@/components/NoteText";
import { NoteToolbar } from "@/components/NoteToolbar";
import { moveItem, removeNote } from "@/lib/note-actions";
import type { NoteSession } from "@/lib/note-session";
import { isEditing } from "@/lib/state";
import { errorText, useTexts } from "@/lib/texts";
import { downloadFile } from "@/lib/transfer";
import type { Contents } from "@/lib/types";
import { useShortcuts } from "@/lib/use-shortcuts";
import { run } from "@/lib/workspace";

/** Properties of the open note. */
interface NoteViewProps {
  session: NoteSession;
  contents: Contents;
}

/** Open note: the folder, the title, the text and the notes that link to it. */
export function NoteView({ session, contents }: NoteViewProps) {
  const texts = useTexts();
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const { path, state } = snapshot;
  const [error, setError] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLSelectElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /** Runs a change and shows its error. */
  const attempt = async (change: () => Promise<unknown>) => {
    setError("");
    try {
      await change();
    } catch (cause) {
      setError(errorText(texts, cause));
    }
  };

  /** Moves the focus to the editor or to the rendered text. */
  const focusContent = () => {
    const content = contentRef.current;
    (content?.querySelector<HTMLElement>(".cm-content") ?? content)?.focus();
  };

  useShortcuts({
    toggleEditing: () => {
      isEditing.set(!isEditing.get());
      contentRef.current?.focus();
    },
    rename: () => titleRef.current?.select(),
    move: () => folderRef.current?.focus(),
    remove: () => void removeNote(session),
    downloadNote: () => void run(() => downloadFile(path)),
  });

  return (
    <article className="flex min-w-0 flex-col gap-4">
      <NoteToolbar
        folderRef={folderRef}
        session={session}
        path={path}
        state={state}
        folders={contents.folders}
        onMove={(target) => void attempt(() => moveItem(path, target))}
      />
      <FileTitle
        ref={titleRef}
        path={path}
        onRename={(target) => {
          setError("");
          return moveItem(path, target);
        }}
        onError={(cause) => setError(errorText(texts, cause))}
        onEnter={focusContent}
      />
      {error && (
        <p role="alert" className="text-base text-danger">
          {error}
        </p>
      )}
      <NoteChoices
        state={state}
        onResolve={(resolution) =>
          void attempt(() => session.resolve(resolution))
        }
      />
      <div ref={contentRef} tabIndex={-1} className="text-base outline-none">
        <NoteText session={session} snapshot={snapshot} contents={contents} />
      </div>
      <Backlinks path={path} contents={contents} />
    </article>
  );
}
