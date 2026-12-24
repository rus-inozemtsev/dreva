import { Icon } from "@/components/Icon";
import { ToolButton } from "@/components/ToolButton";
import { removeItem } from "@/lib/note-actions";
import { useTexts } from "@/lib/texts";
import { downloadFile } from "@/lib/transfer";
import type { Table } from "@/lib/use-table";
import { run } from "@/lib/workspace";

/** Properties of the toolbar. */
interface TableToolbarProps {
  path: string;
  table: Table;
  hasFilters: boolean;
  onToggleFilters: () => void;
  onOpenColumns: () => void;
}

/** View of the open table with the buttons that change it. */
export function TableToolbar({
  path,
  table: { base, view, position, selectView },
  hasFilters,
  onToggleFilters,
  onOpenColumns,
}: TableToolbarProps) {
  const texts = useTexts();
  return (
    <div className="-mr-2 -ml-3 flex flex-wrap items-center gap-1 max-sm:gap-0">
      {base && base.views.length > 1 && (
        <label className="ui-button ui-button-quiet min-w-24 shrink has-focus-visible:ring-3 has-focus-visible:ring-foreground/30">
          <Icon name="table" />
          <select
            aria-label={texts.tableView}
            value={position}
            onChange={({ target }) => selectView(Number(target.value))}
            className="field-sizing-content max-w-40 appearance-none truncate bg-transparent outline-none pointer-coarse:text-base"
          >
            {base.views.map(({ name }, index) => (
              <option key={`${index} ${name}`} value={index}>
                {name}
              </option>
            ))}
          </select>
          <Icon name="expand" />
        </label>
      )}
      {view && (
        <>
          <ToolButton
            icon="filters"
            label={`${texts.filters} ${view.conditions.length || ""}`.trim()}
            shortcut="filters"
            hasLabel
            isExpanded={hasFilters}
            onClick={onToggleFilters}
          />
          <ToolButton
            icon="columns"
            label={texts.columns}
            shortcut="columns"
            hasLabel
            onClick={onOpenColumns}
          />
        </>
      )}
      <span className="flex-1" />
      <ToolButton
        icon="download"
        label={texts.downloadNote}
        shortcut="downloadNote"
        onClick={() => void run(() => downloadFile(path))}
      />
      <ToolButton
        icon="trash"
        label={texts.remove}
        shortcut="remove"
        onClick={() => void removeItem({ kind: "note", id: path })}
      />
    </div>
  );
}
