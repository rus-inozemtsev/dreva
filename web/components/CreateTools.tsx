import { ListButton } from "@/components/ListButton";
import type { AppMessages } from "@/lib/app-messages";

/** Buttons that create a folder and a table. */
export function CreateTools({ texts }: { texts: AppMessages }) {
  return (
    <div className="flex shrink-0">
      <ListButton
        action="createFolder"
        icon="newFolder"
        label={texts.newFolder}
        shortcut="newFolder"
      />
      <ListButton
        action="createTable"
        icon="table"
        label={texts.newTable}
        shortcut="newTable"
      />
    </div>
  );
}
