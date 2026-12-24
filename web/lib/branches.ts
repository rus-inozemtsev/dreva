import type { Contents, Folder, NoteSummary } from "@/lib/types";

/** Folders and notes of one parent. */
interface Branch {
  folders: Folder[];
  notes: NoteSummary[];
}

/** Folders and notes by their parents. */
export type Branches = Map<string | null, Branch>;

/** Order of names in which numbers go by their values. */
const COLLATOR = new Intl.Collator(undefined, { numeric: true });

/**
 * Groups the contents of the storage by their parents.
 *
 * - adds each folder and each file to its parent
 * - sorts the folders and the files of each parent by name
 */
export function groupByParent({ folders, notes, tables }: Contents): Branches {
  const branches: Branches = new Map();
  const branchOf = (parent: string | null) => {
    const branch = branches.get(parent) ?? { folders: [], notes: [] };
    branches.set(parent, branch);
    return branch;
  };
  for (const folder of folders) {
    branchOf(folder.parentId).folders.push(folder);
  }
  for (const note of [...tables, ...notes]) {
    branchOf(note.folderId).notes.push(note);
  }
  for (const branch of branches.values()) {
    branch.folders.sort((first, second) =>
      COLLATOR.compare(first.name, second.name),
    );
    branch.notes.sort((first, second) =>
      COLLATOR.compare(first.title, second.title),
    );
  }
  return branches;
}
