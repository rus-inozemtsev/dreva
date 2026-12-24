"use client";

import { ToolButton } from "@/components/ToolButton";
import { useContents } from "@/lib/contents";
import { removeItem } from "@/lib/note-actions";
import { folderForm, selectedFolder } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";

/** Buttons that change the selected folder. */
export function FolderTools() {
  const texts = useTexts();
  const id = useStore(selectedFolder);
  const folder = useContents().folders.find((item) => item.id === id);
  if (!folder) {
    return null;
  }
  return (
    <div className="flex items-center rounded-control bg-hover/60 pl-2 text-sm">
      <span className="mr-auto truncate text-muted">{folder.name}</span>
      <ToolButton
        icon="edit"
        label={texts.editFolder}
        shortcut="editFolder"
        onClick={() => folderForm.set({ folder })}
      />
      <ToolButton
        icon="trash"
        label={texts.removeFolder}
        shortcut="removeFolder"
        onClick={() => void removeItem({ kind: "folder", id: folder.id })}
      />
    </div>
  );
}
