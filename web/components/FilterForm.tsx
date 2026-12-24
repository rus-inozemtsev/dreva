import { useId, useState } from "react";
import { ConditionRow } from "@/components/ConditionRow";
import { Icon } from "@/components/Icon";
import { describeFilter, type FilterNode, type Mode } from "@/lib/base-file";
import { type Condition, parseCondition } from "@/lib/conditions";
import type { KnownProperty } from "@/lib/table-data";
import { CONDITION_FIELD } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import type { Folder } from "@/lib/types";

/** Condition of a new row. */
const NEW_CONDITION: Condition = {
  property: { scope: "file", name: "tags" },
  relation: "contains",
  value: "",
};

/** Properties of the form with the conditions of a view. */
interface FilterFormProps {
  mode: Mode;
  conditions: FilterNode[];
  /** Filter of all views. */
  common: FilterNode | null;
  known: KnownProperty[];
  folders: Folder[];
  onChange: (mode: Mode, conditions: FilterNode[]) => void;
}

/** Form that shows and changes the conditions of a view. */
export function FilterForm({
  mode,
  conditions,
  common,
  known,
  folders,
  onChange,
}: FilterFormProps) {
  const texts = useTexts();
  const [hasDraft, setHasDraft] = useState(false);
  const modeId = useId();
  const names = { and: texts.allOf, or: texts.anyOf, not: texts.noneOf };

  return (
    <section
      aria-label={texts.filters}
      className="space-y-2 rounded-panel border border-line bg-hover/40 p-3 text-sm"
    >
      {common && (
        <p className="text-muted">
          {texts.everyView} <code>{describeFilter(common)}</code>
        </p>
      )}
      {conditions.length > 0 && (
        <select
          id={modeId}
          aria-label={texts.filters}
          value={mode}
          onChange={(event) => onChange(event.target.value as Mode, conditions)}
          className={CONDITION_FIELD}
        >
          {Object.entries(names).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      )}
      <ul className="space-y-2">
        {conditions.map((node, index) => {
          const source = describeFilter(node);
          const condition =
            typeof node === "string" ? parseCondition(node) : null;
          const remove = () => onChange(mode, conditions.toSpliced(index, 1));
          return condition ? (
            <ConditionRow
              key={`${index} ${source}`}
              condition={condition}
              known={known}
              folders={folders}
              onChange={(next) => onChange(mode, conditions.with(index, next))}
              onRemove={remove}
            />
          ) : (
            <li
              key={`${index} ${source}`}
              className="flex flex-wrap items-center gap-2"
            >
              <code>{source}</code>
              <button
                type="button"
                aria-label={texts.removeFilter}
                title={texts.removeFilter}
                onClick={remove}
                className="ui-button ui-button-quiet ui-button-icon"
              >
                <Icon name="close" />
              </button>
            </li>
          );
        })}
        {hasDraft && (
          <ConditionRow
            key="draft"
            condition={NEW_CONDITION}
            known={known}
            folders={folders}
            takesFocus
            onChange={(source) => {
              setHasDraft(false);
              onChange(mode, [...conditions, source]);
            }}
            onRemove={() => setHasDraft(false)}
          />
        )}
      </ul>
      {!hasDraft && (
        <button
          type="button"
          onClick={() => setHasDraft(true)}
          className="ui-button ui-button-quiet"
        >
          <Icon name="plus" />
          {texts.addFilter}
        </button>
      )}
    </section>
  );
}
