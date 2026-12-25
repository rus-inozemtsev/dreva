/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */
"use client";

import { type KeyboardEvent, type ReactNode, useMemo } from "react";
import { NoteTree } from "@/components/NoteTree";
import { SearchResults } from "@/components/SearchResults";
import { groupByParent } from "@/lib/branches";
import { useContents } from "@/lib/contents";
import { allowDrop, readDrop } from "@/lib/drag";
import { moveFocus } from "@/lib/list-keys";
import { dropItem } from "@/lib/note-actions";
import { openFolders, toggleFolder } from "@/lib/open-folders";
import { isInside } from "@/lib/paths";
import { useRemoval } from "@/lib/removal";
import { openFile, searchText, selectedFolder } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useSearch } from "@/lib/use-search";
import { open } from "@/lib/workspace";

/** Properties of the list. */
interface ListAreaProps {
  label: string;
  /** Line over the search with the name of the place. */
  header: ReactNode;
  /** Search field. */
  search: ReactNode;
  /** Part over the tree that the search hides. */
  toolbar: ReactNode;
}

/** Name of the place and the search field with the folders and the notes, or with the notes that the search has found. */
export function ListArea({ label, header, search, toolbar }: ListAreaProps) {
  const contents = useContents();
  const { hidden } = useRemoval();
  const { query, found } = useSearch(contents);
  const current = useStore(openFile)?.path ?? null;
  const folderId = useStore(selectedFolder);
  const folders = useStore(openFolders);
  const branches = useMemo(() => groupByParent(contents), [contents]);
  const visible = found?.filter(
    ({ path }) => !hidden.some((item) => isInside(path, item)),
  );

  const handleKeys = (event: KeyboardEvent<HTMLElement>) => {
    const isField = event.target instanceof HTMLInputElement;
    if (event.key === "Escape") {
      searchText.set("");
    } else if (event.key === "Enter" && isField) {
      const [first] = visible ?? [];
      const isSettled = query === searchText.get().trim();
      if (query && isSettled && first && !event.nativeEvent.isComposing) {
        void open(first.path);
      }
    }
    moveFocus(event);
  };

  return (
    <div
      onKeyDown={handleKeys}
      className="flex min-h-0 flex-1 flex-col gap-1 px-2"
    >
      {header}
      <div className="flex flex-col gap-1 compact:hidden">
        {search}
        {!query && toolbar}
      </div>
      <nav
        aria-label={label}
        onDragOver={allowDrop}
        onDrop={(event) => {
          const item = readDrop(event);
          if (item) {
            dropItem(item, null);
          }
        }}
        className="mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6 compact:hidden"
      >
        {query ? (
          visible && <SearchResults found={visible} current={current} />
        ) : (
          <NoteTree
            branches={branches}
            noteId={current}
            folderId={folderId}
            openFolders={folders}
            onToggleFolder={toggleFolder}
            onOpenNote={(path) => void open(path)}
            onSelectFolder={(id) =>
              selectedFolder.set(id === folderId ? null : id)
            }
            onDropItem={dropItem}
          />
        )}
      </nav>
    </div>
  );
}
