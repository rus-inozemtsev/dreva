"use client";

import { Dialog } from "@/components/Dialog";
import { FolderSelect } from "@/components/FolderSelect";
import type { Messages } from "@/lib/messages";
import { FIELD } from "@/lib/styles";
import type { Folder } from "@/lib/types";

/** Values of the folder form. */
export interface FolderValues {
  name: string;
  parentId: string | null;
}

/** Properties of the folder form. */
interface FolderDialogProps {
  texts: Messages["workspace"];
  folders: Folder[];
  /** Folder to edit. Without it the form creates a folder. */
  folder?: Folder;
  /** Parent of a new folder. */
  parentId: string | null;
  onSave: (values: FolderValues) => Promise<void>;
  onClose: () => void;
}

/** Form that creates, renames or moves a folder. */
export function FolderDialog({
  texts,
  folders,
  folder,
  parentId,
  onSave,
  onClose,
}: FolderDialogProps) {
  return (
    <Dialog
      title={folder ? texts.editFolder : texts.newFolder}
      texts={texts}
      onClose={onClose}
      onSubmit={(data) =>
        onSave({
          name: String(data.get("name")),
          parentId: String(data.get("parentId")) || null,
        })
      }
    >
      <label className="block space-y-1.5 text-sm">
        <span className="block">{texts.name}</span>
        <input
          name="name"
          required
          maxLength={200}
          pattern=".*\S.*"
          defaultValue={folder?.name}
          className={FIELD}
        />
      </label>
      <FolderSelect
        name="parentId"
        label={texts.parent}
        emptyLabel={texts.topLevel}
        folders={folders}
        value={folder ? folder.parentId : parentId}
        excludedId={folder?.id}
      />
    </Dialog>
  );
}
