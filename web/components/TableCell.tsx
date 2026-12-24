import { useRef, useState } from "react";
import type { Kind } from "@/lib/conditions";
import type { Property } from "@/lib/expressions";
import type { PropertyValue } from "@/lib/front-matter";
import { titleOf } from "@/lib/paths";
import { CELL_FOCUS } from "@/lib/styles";
import {
  type CellValue,
  describeValue,
  fromFieldText,
  isTitle,
  toFieldText,
} from "@/lib/table-data";
import { open } from "@/lib/workspace";

/** Properties of a cell. */
interface TableCellProps {
  /** Number of the row. The header has the number zero. */
  row: number;
  /** Number of the column. */
  index: number;
  column: Property;
  kind: Kind;
  label: string;
  value: CellValue;
  /** Path of the note. */
  path: string;
  onFocusCell: (row: number, column: number) => void;
  onEdit: (value: PropertyValue) => void;
}

/** Cell of a table. Enter or a double click changes its value or opens the note. */
export function TableCell({
  row,
  index,
  column,
  kind,
  label,
  value,
  path,
  onFocusCell,
  onEdit,
}: TableCellProps) {
  const [isEdited, setIsEdited] = useState(false);
  const isCancelled = useRef(false);
  const isBoolean =
    column.scope === "note" &&
    (typeof value === "boolean" || (value === null && kind === "boolean"));
  const text = column.scope === "note" ? toFieldText(value) : null;

  const act = () => {
    if (isBoolean) {
      onEdit(value !== true);
    } else if (text === null) {
      void open(path);
    } else {
      isCancelled.current = false;
      setIsEdited(true);
    }
  };

  const field = text !== null && (
    <input
      autoFocus
      aria-label={label}
      type="text"
      autoCorrect="off"
      spellCheck={false}
      placeholder={kind === "date" ? "2026-01-31" : undefined}
      defaultValue={text}
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }
        if (event.key === "Enter" || event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          isCancelled.current = event.key === "Escape";
          event.currentTarget.blur();
          requestAnimationFrame(() => onFocusCell(row, index));
        }
      }}
      onBlur={(event) => {
        setIsEdited(false);
        const next = event.target.value;
        if (!isCancelled.current && next !== text) {
          onEdit(fromFieldText(next, value, kind));
        }
      }}
      className="-mx-1 w-full min-w-24 rounded border border-field bg-surface px-1 outline-none pointer-coarse:text-base"
    />
  );

  const title = (
    <button
      type="button"
      tabIndex={-1}
      onClick={() => void open(path)}
      className="min-w-40 text-left font-medium hover:underline pointer-coarse:-my-2 pointer-coarse:min-h-touch"
    >
      {titleOf(path)}
    </button>
  );

  const checkbox = (
    <label className="-mx-3 -my-2 flex px-3 py-2 pointer-coarse:min-h-touch pointer-coarse:items-center">
      <input
        type="checkbox"
        tabIndex={-1}
        aria-label={label}
        checked={value === true}
        onChange={act}
        className="ui-checkbox block"
      />
    </label>
  );

  return (
    <td
      data-cell={`${row}:${index}`}
      tabIndex={-1}
      onDoubleClick={() => {
        if (!isBoolean && !isEdited) {
          act();
        }
      }}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" || (isBoolean && event.key === " "))
        ) {
          event.preventDefault();
          act();
        }
      }}
      className={`max-w-80 border-b border-line px-3 py-2 align-top ${kind === "number" || kind === "date" ? "whitespace-nowrap tabular-nums" : ""} ${CELL_FOCUS}`}
    >
      {isEdited && field ? (
        field
      ) : isTitle(column) ? (
        title
      ) : isBoolean ? (
        checkbox
      ) : (
        <span className="line-clamp-3 break-words">
          {describeValue(column, value)}
        </span>
      )}
    </td>
  );
}
