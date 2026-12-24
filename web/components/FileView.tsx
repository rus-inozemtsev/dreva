/**
 * @see https://nextjs.org/docs/app/guides/lazy-loading
 */
"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { NoteView } from "@/components/NoteView";
import { StageMessage } from "@/components/StageMessage";
import { useContents } from "@/lib/contents";
import { loadTableView } from "@/lib/lazy-parts";
import { openFile, stage } from "@/lib/state";
import { useStore } from "@/lib/store";

const TableView = dynamic(loadTableView, { ssr: false });

/** Properties of the open file. */
interface FileViewProps {
  /** Message for a storage without notes. */
  empty: ReactNode;
  /** Message for a storage without an open file. */
  closed: ReactNode;
}

/** Open note or table, or a message in place of it. */
export function FileView({ empty, closed }: FileViewProps) {
  const contents = useContents();
  const current = useStore(stage);
  const file = useStore(openFile);
  if (current === "loading") {
    return null;
  }
  if (current !== "ready") {
    return <StageMessage stage={current} />;
  }
  if (file?.session) {
    return (
      <NoteView
        key={file.session.id}
        session={file.session}
        contents={contents}
      />
    );
  }
  if (file) {
    return <TableView path={file.path} contents={contents} />;
  }
  return contents.notes.length + contents.tables.length === 0 ? empty : closed;
}
