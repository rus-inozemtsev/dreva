import { FileActions } from "@/components/FileActions";
import { Icon } from "@/components/Icon";
import { type BarSlots, PanelBar } from "@/components/PanelBar";
import { ToolButton } from "@/components/ToolButton";
import { removeItem } from "@/lib/note-actions";
import { useTexts } from "@/lib/texts";
import type { Table } from "@/lib/use-table";

/** Properties of the toolbar. */
interface TableToolbarProps {
  slots?: BarSlots;
  path: string;
  table: Table;
  hasFilters: boolean;
  onToggleFilters: () => void;
  onOpenColumns: () => void;
}

/** View of the open table with the buttons that change it. */
export function TableToolbar({
  slots,
  path,
  table: { base, view, position, selectView },
  hasFilters,
  onToggleFilters,
  onOpenColumns,
}: TableToolbarProps) {
  const texts = useTexts();
  return (
    <PanelBar slots={slots}>
      {base && base.views.length > 1 && (
        <label className="ui-button ui-button-quiet min-w-0 shrink justify-start has-focus-visible:ring-3 has-focus-visible:ring-foreground/30">
          <Icon name="table" />
          <select
            aria-label={texts.tableView}
            value={position}
            onChange={({ target }) => selectView(Number(target.value))}
            className="field-sizing-content max-w-40 min-w-0 appearance-none truncate bg-transparent outline-none pointer-coarse:text-base"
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
            label={texts.filters}
            count={view.conditions.length}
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
      <span data-tauri-drag-region className="h-full flex-1" />
      <FileActions path={path} isTable />
      <ToolButton
        icon="trash"
        label={texts.remove}
        shortcut="remove"
        onClick={() => void removeItem({ kind: "note", id: path })}
      />
    </PanelBar>
  );
}
