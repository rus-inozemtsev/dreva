/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useRef, useState, useSyncExternalStore } from "react";
import { Backlinks } from "@/components/Backlinks";
import { FileTitle } from "@/components/FileTitle";
import { NoteChoices } from "@/components/NoteChoices";
import { NoteText } from "@/components/NoteText";
import { NoteToolbar } from "@/components/NoteToolbar";
import type { BarSlots } from "@/components/PanelBar";
import { PanelContent } from "@/components/PanelContent";
import { useFileShortcuts } from "@/lib/file-actions";
import { moveItem, removeNote } from "@/lib/note-actions";
import type { NoteSession } from "@/lib/note-session";
import { isEditing } from "@/lib/state";
import { errorText, useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";
import { useShortcuts } from "@/lib/use-shortcuts";

/** Properties of the open note. */
interface NoteViewProps {
  /** Elements of the browser in the bar. */
  slots?: BarSlots;
  session: NoteSession;
  contents: Contents;
}

/** Open note: the folder, the title, the text and the notes that link to it. */
export function NoteView({ slots, session, contents }: NoteViewProps) {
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

  /** Moves the focus to the text. */
  const focusContent = () => {
    const content = contentRef.current;
    (content?.querySelector<HTMLElement>(".cm-content") ?? content)?.focus();
  };

  const fileShortcuts = useFileShortcuts(path);

  useShortcuts({
    toggleEditing: () => {
      const isInText = contentRef.current?.contains(document.activeElement);
      if (isEditing.get() && !isInText) {
        focusContent();
        return;
      }
      isEditing.set(!isEditing.get());
      contentRef.current?.focus();
    },
    rename: () => titleRef.current?.select(),
    move: () => folderRef.current?.focus(),
    remove: () => void removeNote(session),
    ...fileShortcuts,
  });

  return (
    <>
      <NoteToolbar
        slots={slots}
        folderRef={folderRef}
        session={session}
        path={path}
        state={state}
        folders={contents.folders}
        onMove={(target) => void attempt(() => moveItem(path, target))}
      />
      {state === "failed" && (
        <p role="alert" className="ui-error border-b border-line px-5 py-2">
          {texts.saveFailed}
        </p>
      )}
      <PanelContent>
        <article className="mx-auto flex w-full max-w-text min-w-0 flex-col gap-4 pb-16">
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
            <p role="alert" className="ui-error text-base">
              {error}
            </p>
          )}
          <NoteChoices
            state={state}
            onResolve={(resolution) =>
              void attempt(() => session.resolve(resolution))
            }
          />
          <div
            ref={contentRef}
            tabIndex={-1}
            className="text-base outline-none"
          >
            <NoteText
              session={session}
              snapshot={snapshot}
              contents={contents}
            />
          </div>
          <Backlinks path={path} contents={contents} />
        </article>
      </PanelContent>
    </>
  );
}
