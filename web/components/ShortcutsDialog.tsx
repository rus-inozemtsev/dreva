/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { Keys } from "@/components/Keys";
import type { AppMessages } from "@/lib/app-messages";
import { SHORTCUTS_LIST } from "@/lib/element-ids";
import { listKeys } from "@/lib/shortcuts";

/** Keys of each action in the order of the list. */
const ROWS: Record<keyof AppMessages["shortcuts"], string[]> = {
  search: listKeys("search"),
  newNote: listKeys("newNote"),
  newFolder: listKeys("newFolder"),
  newTable: listKeys("newTable"),
  openFolder: listKeys("openFolder"),
  toggleEditing: listKeys("toggleEditing"),
  cells: ["Enter"],
  rename: listKeys("rename"),
  move: listKeys("move"),
  editFolder: listKeys("editFolder"),
  submit: ["⌘↩"],
  removeSelected: listKeys("removeSelected"),
  remove: listKeys("remove"),
  removeFolder: listKeys("removeFolder"),
  undo: listKeys("undo"),
  link: ["[["],
  filters: listKeys("filters"),
  columns: listKeys("columns"),
  moveColumn: ["⌥←", "⌥→"],
  downloadNote: listKeys("downloadNote"),
  exportAll: listKeys("exportAll"),
  sync: listKeys("sync"),
  arrows: ["↑", "↓", "←", "→"],
  buttons: ["Tab"],
  close: ["Esc"],
  settings: listKeys("settings"),
  help: listKeys("help"),
};

/** Window with the keys of the working part. */
export function ShortcutsDialog({ texts }: { texts: AppMessages }) {
  return (
    <dialog
      id={SHORTCUTS_LIST}
      aria-label={texts.keyboard}
      className="ui-dialog ui-dialog-wide"
    >
      <h2 className="ui-dialog-title">{texts.keyboard}</h2>
      <dl
        tabIndex={0}
        autoFocus
        className="ui-keys -mx-2 max-h-[calc(100dvh-13rem)] overflow-y-auto rounded-control px-2 py-1 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
      >
        {(Object.keys(ROWS) as (keyof typeof ROWS)[]).map((name) => (
          <div key={name}>
            <dt>
              {ROWS[name].map((key) => (
                <Keys key={key}>{key}</Keys>
              ))}
            </dt>
            <dd>{texts.shortcuts[name]}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog" className="ui-dialog-buttons">
        <button type="submit" className="ui-button ui-button-primary">
          {texts.done}
        </button>
      </form>
    </dialog>
  );
}
