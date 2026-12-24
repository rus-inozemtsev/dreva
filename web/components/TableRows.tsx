import { TableGrid } from "@/components/TableGrid";
import type { BaseFile, View } from "@/lib/base-file";
import { titleOf } from "@/lib/paths";
import { LINK_BUTTON } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import type { useRows } from "@/lib/use-rows";
import type { Table } from "@/lib/use-table";

/** Properties of the rows. */
interface TableRowsProps {
  path: string;
  base: BaseFile;
  view: View;
  table: Table;
  rows: ReturnType<typeof useRows>;
}

/** Notes of the shown view with messages about the parts that cannot be calculated. */
export function TableRows({ path, base, view, table, rows }: TableRowsProps) {
  const texts = useTexts();
  const { found, known, unsupported, showMore } = rows;
  return (
    <>
      {unsupported && (
        <p role="alert" className="text-danger">
          {texts.unsupported} <code>{unsupported}</code>
        </p>
      )}
      {view.columns.some(({ scope }) => scope === "formula") && (
        <p className="text-muted">{texts.noFormulas}</p>
      )}
      {view.group && <p className="text-muted">{texts.noGroups}</p>}
      {found === null ? (
        <p role="status" className="text-muted">
          {texts.indexing}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto overscroll-x-contain">
            <TableGrid
              title={titleOf(path)}
              columns={view.columns}
              rows={found.rows}
              sort={view.sort}
              known={known}
              labels={base.labels}
              onSort={(sort) => table.change({ sort })}
              onReorder={(columns) => table.change({ columns })}
              onEdit={table.edit}
            />
          </div>
          {found.total === 0 && !unsupported && (
            <p className="text-muted">{texts.noRows}</p>
          )}
          {found.total > 0 && (
            <p className="flex items-baseline gap-5 text-sm text-muted">
              {texts.shown}: {found.rows.length} / {found.total}
              {found.rows.length < found.total && (
                <button
                  type="button"
                  onClick={showMore}
                  className={LINK_BUTTON}
                >
                  {texts.moreRows}
                </button>
              )}
            </p>
          )}
        </>
      )}
    </>
  );
}
