/**
 * @see https://react.dev/reference/react/useRef
 */
import { useRef, useState } from "react";
import { ColumnsDialog } from "@/components/ColumnsDialog";
import { FileTitle } from "@/components/FileTitle";
import { FilterForm } from "@/components/FilterForm";
import { TableRows } from "@/components/TableRows";
import { TableToolbar } from "@/components/TableToolbar";
import { useFileShortcuts } from "@/lib/file-actions";
import { moveItem, removeItem } from "@/lib/note-actions";
import { useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";
import { useRows } from "@/lib/use-rows";
import { useShortcuts } from "@/lib/use-shortcuts";
import { useTable } from "@/lib/use-table";

/** Properties of the open table. */
interface TableViewProps {
  path: string;
  contents: Contents;
}

/** Open table: the views, the title, the conditions and the notes. */
export function TableView({ path, contents }: TableViewProps) {
  const texts = useTexts();
  const table = useTable(path, contents);
  const rows = useRows(table, contents);
  const [hasFilters, setHasFilters] = useState(false);
  const [hasColumns, setHasColumns] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const { base, view, position, error, showError, change } = table;

  const fileShortcuts = useFileShortcuts(path, true);

  useShortcuts({
    filters: () => setHasFilters(!hasFilters),
    columns: () => setHasColumns(true),
    rename: () => titleRef.current?.select(),
    remove: () => void removeItem({ kind: "note", id: path }),
    ...fileShortcuts,
  });

  return (
    <article className="flex min-w-0 flex-col gap-4 text-base">
      <TableToolbar
        path={path}
        table={table}
        hasFilters={hasFilters}
        onToggleFilters={() => setHasFilters(!hasFilters)}
        onOpenColumns={() => setHasColumns(true)}
      />
      <FileTitle
        ref={titleRef}
        path={path}
        onRename={(target) => moveItem(path, target)}
        onError={showError}
        onEnter={() => titleRef.current?.blur()}
      />
      {error && (
        <p role="alert" className="ui-error">
          {error}
        </p>
      )}
      {base === null && <p role="alert">{texts.invalidTable}</p>}
      {base && view && (
        <>
          {hasFilters && (
            <FilterForm
              key={position}
              mode={view.mode}
              conditions={view.conditions}
              common={base.filter}
              known={rows.known}
              folders={contents.folders}
              onChange={(mode, conditions) => change({ mode, conditions })}
            />
          )}
          <TableRows
            path={path}
            base={base}
            view={view}
            table={table}
            rows={rows}
          />
          {hasColumns && (
            <ColumnsDialog
              columns={view.columns}
              known={rows.known}
              labels={base.labels}
              onChange={(columns) => change({ columns })}
              onClose={() => setHasColumns(false)}
            />
          )}
        </>
      )}
    </article>
  );
}
