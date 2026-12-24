import type { Ref } from "react";
import { FolderPicker } from "@/components/FolderPicker";
import { ToolButton } from "@/components/ToolButton";
import { removeNote } from "@/lib/note-actions";
import type { NoteSession, NoteSnapshot } from "@/lib/note-session";
import { isEditing } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import { downloadFile } from "@/lib/transfer";
import type { Folder } from "@/lib/types";
import { run } from "@/lib/workspace";

/** Properties of the toolbar. */
interface NoteToolbarProps {
  folderRef: Ref<HTMLSelectElement>;
  session: NoteSession;
  path: string;
  state: NoteSnapshot["state"];
  folders: Folder[];
  onMove: (path: string) => void;
}

/** Folder and state of the open note with the buttons that change it. */
export function NoteToolbar({
  folderRef,
  session,
  path,
  state,
  folders,
  onMove,
}: NoteToolbarProps) {
  const texts = useTexts();
  const isWriting = useStore(isEditing);
  const status = {
    saved: texts.saved,
    saving: texts.saving,
    failed: texts.saveFailed,
    conflict: "",
    missing: "",
  }[state];
  return (
    <div className="-mr-2 -ml-3 flex items-center gap-1">
      <FolderPicker
        ref={folderRef}
        path={path}
        folders={folders}
        onMove={onMove}
      />
      <span
        role="status"
        className={`min-w-0 flex-1 truncate px-2 text-sm ${state === "failed" ? "text-danger" : "text-muted"}`}
      >
        <span className={state === "saved" ? "max-sm:sr-only" : ""}>
          {status}
        </span>
      </span>
      <ToolButton
        icon={isWriting ? "read" : "edit"}
        label={isWriting ? texts.read : texts.edit}
        shortcut="toggleEditing"
        hasLabel
        onClick={() => isEditing.set(!isWriting)}
      />
      <ToolButton
        icon="download"
        label={texts.downloadNote}
        shortcut="downloadNote"
        onClick={() => void run(() => downloadFile(path))}
      />
      <ToolButton
        icon="trash"
        label={texts.remove}
        shortcut="remove"
        onClick={() => void removeNote(session)}
      />
    </div>
  );
}
