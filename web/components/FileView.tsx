/**
 * @see https://react.dev/reference/react/lazy
 */
"use client";

import { type ReactNode, Suspense, lazy } from "react";
import { NoteView } from "@/components/NoteView";
import { type BarSlots, PanelBar } from "@/components/PanelBar";
import { PanelContent } from "@/components/PanelContent";
import { useContents } from "@/lib/contents";
import { loadTableView } from "@/lib/lazy-parts";
import { openFile, stage } from "@/lib/state";
import { useStore } from "@/lib/store";

const TableView = lazy(loadTableView);

/** Properties of the open file. */
interface FileViewProps {
  /** Elements that the browser adds to the bar over the file. */
  slots?: BarSlots;
  /** Message for a storage without notes. */
  empty: ReactNode;
  /** Message for a storage without an open file. */
  closed: ReactNode;
  /** Message for a storage that cannot be opened. */
  blocked?: ReactNode;
}

/** Main panel: the open note or table with its tools, or a message in place of it. */
export function FileView({ slots, empty, closed, blocked }: FileViewProps) {
  const contents = useContents();
  const current = useStore(stage);
  const file = useStore(openFile);
  if (current === "ready" && file?.session) {
    return (
      <NoteView
        key={file.session.id}
        slots={slots}
        session={file.session}
        contents={contents}
      />
    );
  }
  if (current === "ready" && file) {
    return (
      <Suspense fallback={<PanelBar slots={slots} />}>
        <TableView slots={slots} path={file.path} contents={contents} />
      </Suspense>
    );
  }
  let message = blocked;
  if (current === "loading") {
    message = null;
  } else if (current === "ready") {
    const count = contents.notes.length + contents.tables.length;
    message = count === 0 ? empty : closed;
  }
  return (
    <>
      <PanelBar slots={slots} />
      <PanelContent>{message}</PanelContent>
    </>
  );
}
