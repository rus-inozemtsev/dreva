/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { Keys } from "@/components/Keys";
import type { AppMessages } from "@/lib/app-messages";
import { SHORTCUTS_LIST } from "@/lib/element-ids";
import { listKeys, SHORTCUTS, type ShortcutName } from "@/lib/shortcuts";
import { ACTION_BUTTON, WINDOW } from "@/lib/styles";

/** Window with the keys of the working part. */
export function ShortcutsDialog({ texts }: { texts: AppMessages }) {
  const { shortcuts } = texts;
  const rows: [string[], string][] = [
    ...(Object.keys(SHORTCUTS) as ShortcutName[]).map(
      (name): [string[], string] => [listKeys(name), shortcuts[name]],
    ),
    [["↑", "↓", "←", "→"], shortcuts.arrows],
    [["Enter"], shortcuts.cells],
    [["⌥←", "⌥→"], shortcuts.moveColumn],
    [["[["], shortcuts.link],
    [["⌘↩"], shortcuts.submit],
    [["Tab"], shortcuts.buttons],
    [["Esc"], shortcuts.close],
  ];
  return (
    <dialog
      id={SHORTCUTS_LIST}
      aria-label={texts.keyboard}
      className={`max-w-dialog-wide ${WINDOW}`}
    >
      <h2 className="text-lg">{texts.keyboard}</h2>
      <dl className="my-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5">
        {rows.map(([keys, action]) => (
          <div key={action} className="contents">
            <dt className="flex flex-wrap gap-1">
              {keys.map((key) => (
                <Keys key={key}>{key}</Keys>
              ))}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog">
        <button type="submit" className={ACTION_BUTTON}>
          {texts.done}
        </button>
      </form>
    </dialog>
  );
}
