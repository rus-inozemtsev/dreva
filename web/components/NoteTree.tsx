"use client";

import { useState } from "react";
import { TreeButton } from "@/components/TreeButton";
import type { DroppedItem } from "@/lib/drag";
import type { Folder, NoteSummary } from "@/lib/types";

/** Properties of the tree. */
interface NoteTreeProps {
  folders: Folder[];
  notes: NoteSummary[];
  parentId?: string | null;
  /** Identifier of the open note. */
  noteId: string | null;
  /** Identifier of the folder in which new notes appear. */
  folderId: string | null;
  onOpenNote: (id: string) => void;
  onSelectFolder: (id: string) => void;
  onDropItem: (item: DroppedItem, folderId: string) => void;
}

/** Properties of one folder of the tree. */
interface FolderNodeProps extends Omit<NoteTreeProps, "parentId"> {
  folder: Folder;
}

/** Folder that shows or hides its contents. */
function FolderNode({ folder, ...tree }: FolderNodeProps) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <li>
      <TreeButton
        item={{ kind: "folder", id: folder.id }}
        isExpanded={isOpen}
        onExpand={setIsOpen}
        onSelect={() => {
          setIsOpen(!isOpen);
          tree.onSelectFolder(folder.id);
        }}
        onDropItem={(item) => tree.onDropItem(item, folder.id)}
      >
        <svg
          viewBox="0 0 10 10"
          aria-hidden="true"
          className={`size-2.5 shrink-0 fill-none stroke-current stroke-2 text-muted ${isOpen ? "rotate-90" : ""}`}
        >
          <path d="M3 1l4 4-4 4" />
        </svg>
        <span
          className={`truncate font-heading font-semibold ${tree.folderId === folder.id ? "text-danger" : ""}`}
        >
          {folder.name}
        </span>
      </TreeButton>
      {isOpen && (
        <div className="ml-3 border-l border-line pl-2">
          <NoteTree {...tree} parentId={folder.id} />
        </div>
      )}
    </li>
  );
}

/** Folders and notes of one parent with everything inside them. */
export function NoteTree({ parentId = null, ...tree }: NoteTreeProps) {
  return (
    <ul>
      {tree.folders
        .filter((folder) => folder.parentId === parentId)
        .map((folder) => (
          <FolderNode key={folder.id} folder={folder} {...tree} />
        ))}
      {tree.notes
        .filter((note) => note.folderId === parentId)
        .map((note) => (
          <li key={note.id}>
            <TreeButton
              item={{ kind: "note", id: note.id }}
              isCurrent={tree.noteId === note.id}
              onSelect={() => tree.onOpenNote(note.id)}
            >
              <span className="truncate">{note.title}</span>
            </TreeButton>
          </li>
        ))}
    </ul>
  );
}
