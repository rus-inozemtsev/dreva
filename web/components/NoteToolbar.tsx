import type { Ref } from "react";
import { FileActions } from "@/components/FileActions";
import { FolderPicker } from "@/components/FolderPicker";
import { type BarSlots, PanelBar } from "@/components/PanelBar";
import { ToolButton } from "@/components/ToolButton";
import { removeNote } from "@/lib/note-actions";
import type { NoteSession, NoteSnapshot } from "@/lib/note-session";
import { isEditing } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import type { Folder } from "@/lib/types";

/** Properties of the toolbar. */
interface NoteToolbarProps {
  slots?: BarSlots;
  folderRef: Ref<HTMLSelectElement>;
  session: NoteSession;
  path: string;
  state: NoteSnapshot["state"];
  folders: Folder[];
  onMove: (path: string) => void;
}

/** Folder and state of the open note with the buttons that change it. */
export function NoteToolbar({
  slots,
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
    <PanelBar slots={slots}>
      <FolderPicker
        ref={folderRef}
        path={path}
        folders={folders}
        onMove={onMove}
      />
      <span
        role="status"
        data-tauri-drag-region
        className={`min-w-0 flex-1 truncate px-2 text-sm ${state === "failed" ? "text-danger" : "text-muted"}`}
      >
        <span className={state === "saved" ? "@max-xl:sr-only" : ""}>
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
      <FileActions path={path} />
      <ToolButton
        icon="trash"
        label={texts.remove}
        shortcut="remove"
        onClick={() => void removeNote(session)}
      />
    </PanelBar>
  );
}
