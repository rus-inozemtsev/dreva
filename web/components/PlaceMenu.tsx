/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";
import { ImportButton } from "@/components/ImportButton";
import { PlaceList } from "@/components/PlaceList";
import type { AppMessages } from "@/lib/app-messages";
import { PLACE_MENU } from "@/lib/element-ids";
import { MENU, MENU_ITEM } from "@/lib/styles";

/** Menu with the places of the notes and with the ways to add and to download files. */
export function PlaceMenu({ texts }: { texts: AppMessages }) {
  return (
    <div
      id={PLACE_MENU}
      popover="auto"
      aria-label={texts.places}
      className={`fixed inset-auto top-[calc(env(safe-area-inset-top)+8.75rem)] left-[calc(env(safe-area-inset-left)+0.75rem)] w-max max-w-72 min-w-56 ${MENU}`}
    >
      <PlaceList browserName={texts.inBrowser} openLabel={texts.openFolder} />
      <ImportButton>
        <Icon name="upload" />
        {texts.importFiles}
      </ImportButton>
      <ImportButton isFolder>
        <Icon name="newFolder" />
        {texts.importFolder}
      </ImportButton>
      <ActionButton
        action="exportAll"
        popoverTarget={PLACE_MENU}
        popoverTargetAction="hide"
        className={MENU_ITEM}
      >
        <Icon name="download" />
        {texts.exportAll}
      </ActionButton>
    </div>
  );
}
