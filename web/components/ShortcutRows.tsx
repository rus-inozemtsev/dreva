import { Keys } from "@/components/Keys";

/** Properties of the list. */
interface ShortcutRowsProps<Name extends string> {
  /** Keys of each action in the order of the list. */
  rows: Record<Name, string[]>;
  /** Names of the actions. */
  names: Record<NoInfer<Name>, string>;
}

/** List of the keys with the names of their actions. */
export function ShortcutRows<Name extends string>({
  rows,
  names,
}: ShortcutRowsProps<Name>) {
  return (
    <dl
      tabIndex={0}
      autoFocus
      className="ui-keys -mx-2 max-h-[calc(100dvh-13rem)] overflow-y-auto rounded-control px-2 py-1 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
    >
      {(Object.keys(rows) as Name[]).map((name) => (
        <div key={name}>
          <dt>
            {rows[name].map((key) => (
              <Keys key={key}>{key}</Keys>
            ))}
          </dt>
          <dd>{names[name]}</dd>
        </div>
      ))}
    </dl>
  );
}
