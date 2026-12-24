"use client";

import { FolderDialog } from "@/components/FolderDialog";
import { useContents } from "@/lib/contents";
import { saveFolder } from "@/lib/note-actions";
import { folderForm, selectedFolder } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Window with the form of a folder. */
export function FolderForm() {
  const form = useStore(folderForm);
  const parentId = useStore(selectedFolder);
  const { folders } = useContents();
  if (!form) {
    return null;
  }
  return (
    <FolderDialog
      folders={folders}
      folder={form.folder}
      parentId={parentId}
      onSave={(values) => saveFolder(form.folder, values)}
      onClose={() => folderForm.set(null)}
    />
  );
}
