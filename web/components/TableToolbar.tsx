import { Icon } from "@/components/Icon";
import { ToolButton } from "@/components/ToolButton";
import { removeItem } from "@/lib/note-actions";
import { TOOL_BUTTON } from "@/lib/styles";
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
    <div className="-mx-2 flex flex-wrap items-center gap-1 max-sm:gap-0">
      {base && base.views.length > 1 && (
        <label className={`min-w-24 shrink! ${TOOL_BUTTON}`}>
          <Icon name="table" />
          <select
            aria-label={texts.tableView}
            value={position}
            onChange={({ target }) => selectView(Number(target.value))}
            className="field-sizing-content max-w-40 appearance-none truncate bg-transparent outline-none focus-visible:underline pointer-coarse:text-base"
          >
            {base.views.map(({ name }, index) => (
              <option key={`${index} ${name}`} value={index}>
                {name}
              </option>
            ))}
          </select>
          <Icon name="chevron" className="size-3 rotate-90" />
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
