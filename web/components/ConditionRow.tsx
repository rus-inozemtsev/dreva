import { useState } from "react";
import { Icon } from "@/components/Icon";
import { ValueField } from "@/components/ValueField";
import {
  type Condition,
  formatCondition,
  hasValue,
  RELATIONS,
  type Relation,
} from "@/lib/conditions";
import { formatColumn, parseColumn } from "@/lib/expressions";
import {
  type KnownProperty,
  kindOf,
  labelOf,
  listProperties,
} from "@/lib/table-data";
import { CONDITION_FIELD } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import type { Folder } from "@/lib/types";

/** Properties of one condition. */
interface ConditionRowProps {
  condition: Condition;
  known: KnownProperty[];
  folders: Folder[];
  takesFocus?: boolean;
  /** Handles a condition that has all its parts. */
  onChange: (source: string) => void;
  onRemove: () => void;
}

/** Condition with a property, a relation and a value. */
export function ConditionRow({
  condition,
  known,
  folders,
  takesFocus,
  onChange,
  onRemove,
}: ConditionRowProps) {
  const texts = useTexts();
  const [draft, setDraft] = useState(condition);
  const kind = kindOf(draft.property, known);
  const current = formatColumn(draft.property);
  const options = listProperties(known);
  const isFile = draft.property.scope === "file";
  const suitable = RELATIONS[kind].filter(
    (relation) => !(isFile && kind === "date" && relation === "equal"),
  );
  const relations = suitable.includes(draft.relation)
    ? suitable
    : [...suitable, draft.relation];

  /** Shows a condition and saves it if it has all its parts. */
  const commit = (next: Condition) => {
    setDraft(next);
    const source = formatCondition(next, kindOf(next.property, known));
    if (
      source &&
      source !== formatCondition(condition, kindOf(condition.property, known))
    ) {
      onChange(source);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-2">
      <select
        aria-label={texts.property}
        autoFocus={takesFocus}
        value={current}
        onChange={(event) => {
          const property = parseColumn(event.target.value);
          const next = kindOf(property, known);
          const [relation = "equal"] = RELATIONS[next];
          commit({
            property,
            relation:
              property.scope === "file" && next === "date"
                ? "greater"
                : relation,
            value:
              next === "boolean"
                ? "true"
                : next === "folder"
                  ? (folders[0]?.id ?? "")
                  : "",
          });
        }}
        className={CONDITION_FIELD}
      >
        {!options.some((option) => formatColumn(option) === current) && (
          <option value={current}>
            {labelOf(draft.property, texts.fileProperties)}
          </option>
        )}
        {options.map((option) => (
          <option key={formatColumn(option)} value={formatColumn(option)}>
            {labelOf(option, texts.fileProperties)}
          </option>
        ))}
      </select>
      <select
        aria-label={texts.relation}
        value={draft.relation}
        onChange={(event) =>
          commit({ ...draft, relation: event.target.value as Relation })
        }
        className={CONDITION_FIELD}
      >
        {relations.map((relation) => (
          <option key={relation} value={relation}>
            {texts.relations[relation]}
          </option>
        ))}
      </select>
      {hasValue(draft.relation) && (
        <ValueField
          kind={kind}
          value={draft.value}
          folders={folders}
          onChange={(value) => setDraft({ ...draft, value })}
          onCommit={(value) => commit({ ...draft, value })}
        />
      )}
      <button
        type="button"
        aria-label={texts.removeFilter}
        title={texts.removeFilter}
        onClick={onRemove}
        className="ui-button ui-button-quiet ui-button-icon"
      >
        <Icon name="close" />
      </button>
    </li>
  );
}
