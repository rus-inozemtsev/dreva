/**
 * @see https://react.dev/reference/react/lazy
 */
"use client";

import { type ReactNode, Suspense, lazy } from "react";
import { NoteView } from "@/components/NoteView";
import { useContents } from "@/lib/contents";
import { loadTableView } from "@/lib/lazy-parts";
import { openFile, stage } from "@/lib/state";
import { useStore } from "@/lib/store";

const TableView = lazy(loadTableView);

/** Properties of the open file. */
interface FileViewProps {
  /** Message for a storage without notes. */
  empty: ReactNode;
  /** Message for a storage without an open file. */
  closed: ReactNode;
  /** Message for a storage that cannot be opened. */
  blocked?: ReactNode;
}

/** Open note or table, or a message in place of it. */
export function FileView({ empty, closed, blocked }: FileViewProps) {
  const contents = useContents();
  const current = useStore(stage);
  const file = useStore(openFile);
  if (current === "loading") {
    return null;
  }
  if (current !== "ready") {
    return blocked;
  }
  if (file?.session) {
    return (
      <div className="mx-auto w-full max-w-text">
        <NoteView
          key={file.session.id}
          session={file.session}
          contents={contents}
        />
      </div>
    );
  }
  if (file) {
    return (
      <Suspense>
        <TableView path={file.path} contents={contents} />
      </Suspense>
    );
  }
  return contents.notes.length + contents.tables.length === 0 ? empty : closed;
}
