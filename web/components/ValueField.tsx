import type { Kind } from "@/lib/conditions";
import { CONDITION_FIELD } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import type { Folder } from "@/lib/types";

/** Properties of the field for a value. */
interface ValueFieldProps {
  kind: Kind;
  value: string;
  folders: Folder[];
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
}

/** Field for the value of a condition. */
export function ValueField({
  kind,
  value,
  folders,
  onChange,
  onCommit,
}: ValueFieldProps) {
  const texts = useTexts();
  if (kind === "boolean" || kind === "folder") {
    return (
      <select
        aria-label={texts.value}
        value={value}
        onChange={(event) => onCommit(event.target.value)}
        className={CONDITION_FIELD}
      >
        {kind === "boolean" ? (
          <>
            <option value="true">{texts.yes}</option>
            <option value="false">{texts.no}</option>
          </>
        ) : (
          <>
            {!folders.some(({ id }) => id === value) && (
              <option value={value}>{value}</option>
            )}
            {folders.map(({ id }) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </>
        )}
      </select>
    );
  }
  return (
    <input
      type={kind === "date" ? "date" : "text"}
      aria-label={texts.value}
      placeholder={texts.value}
      autoCorrect="off"
      spellCheck={false}
      value={kind === "date" ? value.slice(0, 10) : value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={() => onCommit(value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          onCommit(value);
        }
      }}
      className={CONDITION_FIELD}
    />
  );
}
