/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { ShortcutRows } from "@/components/ShortcutRows";
import type { AppMessages } from "@/lib/app-messages";
import { SHORTCUTS_LIST } from "@/lib/element-ids";
import { listKeys } from "@/lib/shortcuts";

/** Keys of each action in the order of the list. */
const ROWS: Record<keyof AppMessages["shortcuts"], string[]> = {
  search: listKeys("search"),
  toggleSidebar: listKeys("toggleSidebar"),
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
  openLink: ["⌥↩"],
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
      <ShortcutRows rows={ROWS} names={texts.shortcuts} />
      <form method="dialog" className="ui-dialog-buttons">
        <button type="submit" className="ui-button ui-button-primary">
          {texts.close}
        </button>
      </form>
    </dialog>
  );
}
