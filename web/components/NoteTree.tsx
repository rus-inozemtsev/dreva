import { Icon } from "@/components/Icon";
import { TreeButton } from "@/components/TreeButton";
import type { Branches } from "@/lib/branches";
import type { DroppedItem } from "@/lib/drag";
import { isTable } from "@/lib/paths";
import type { Folder } from "@/lib/types";

/** Properties of the tree. */
interface NoteTreeProps {
  branches: Branches;
  parentId?: string | null;
  /** Path of the open note. */
  noteId: string | null;
  /** Path of the folder in which new notes appear. */
  folderId: string | null;
  openFolders: ReadonlySet<string>;
  onToggleFolder: (id: string, isOpen: boolean) => void;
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
  const isOpen = tree.openFolders.has(folder.id);
  return (
    <li>
      <TreeButton
        item={{ kind: "folder", id: folder.id }}
        isExpanded={isOpen}
        onExpand={(next) => tree.onToggleFolder(folder.id, next)}
        onSelect={() => {
          tree.onToggleFolder(folder.id, !isOpen);
          tree.onSelectFolder(folder.id);
        }}
        onDropItem={(item) => tree.onDropItem(item, folder.id)}
      >
        <Icon
          name="chevron"
          className={`-ml-1 text-muted ${isOpen ? "rotate-90" : ""}`}
        />
        <span
          className={`truncate font-semibold ${tree.folderId === folder.id ? "text-danger" : ""}`}
        >
          {folder.name}
        </span>
      </TreeButton>
      {isOpen && (
        <div className="ml-3 border-l border-line pl-1.5">
          <NoteTree {...tree} parentId={folder.id} />
        </div>
      )}
    </li>
  );
}

/** Folders and notes of one parent with everything inside them. */
export function NoteTree({ parentId = null, ...tree }: NoteTreeProps) {
  const branch = tree.branches.get(parentId);
  return (
    <ul>
      {branch?.folders.map((folder) => (
        <FolderNode key={folder.id} folder={folder} {...tree} />
      ))}
      {branch?.notes.map((note) => (
        <li key={note.id}>
          <TreeButton
            item={{ kind: "note", id: note.id }}
            isCurrent={tree.noteId === note.id}
            onSelect={() => tree.onOpenNote(note.id)}
          >
            {isTable(note.id) && <Icon name="table" className="text-muted" />}
            <span className="truncate">{note.title}</span>
          </TreeButton>
        </li>
      ))}
    </ul>
  );
}
