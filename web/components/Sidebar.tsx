import { AccountButton } from "@/components/AccountButton";
import { EmptyList } from "@/components/EmptyList";
import { EmptyState } from "@/components/EmptyState";
import { FolderTools } from "@/components/FolderTools";
import { Icon } from "@/components/Icon";
import { ListArea } from "@/components/ListArea";
import { ListButton } from "@/components/ListButton";
import { PlaceName } from "@/components/PlaceName";
import { SearchRow } from "@/components/SearchRow";
import { StorageState } from "@/components/StorageState";
import type { Visitor } from "@/lib/account";
import type { AppMessages } from "@/lib/app-messages";
import { PLACE_MENU } from "@/lib/element-ids";
import { SIGN_IN_PATH } from "@/lib/locales";
import { LINK_BUTTON } from "@/lib/styles";

/** Properties of the panel. */
interface SidebarProps {
  visitor: Visitor;
  texts: AppMessages;
}

/**
 * Side panel of the working part in the browser.
 *
 * - shows the place of the notes, the search, the folders and the notes
 * - shows the state of the storage and the user at the bottom
 * - takes the whole width of a narrow screen, with the user at the top
 */
export function Sidebar({ visitor, texts }: SidebarProps) {
  const header = (
    <div className="flex shrink-0 items-center gap-1 pt-2">
      <button
        type="button"
        popoverTarget={PLACE_MENU}
        title={texts.places}
        className="ui-button ui-button-quiet min-w-0 shrink px-2 text-foreground"
      >
        <span className="truncate">
          <PlaceName browserName={texts.inBrowser} />
        </span>
        <Icon name="expand" className="text-faint" />
      </button>
      <span className="ml-auto flex shrink-0 max-md:hidden">
        <ListButton
          action="createNote"
          icon="plus"
          label={texts.newNote}
          shortcut="newNote"
        />
      </span>
      <span className="ml-auto flex shrink-0 md:hidden">
        <AccountButton visitor={visitor} isCompact />
      </span>
    </div>
  );

  const toolbar = (
    <>
      <FolderTools />
      <EmptyList>
        <EmptyState text={texts.emptyTitle} texts={texts} />
      </EmptyList>
    </>
  );

  return (
    <aside className="flex min-h-0 flex-col max-md:flex-1 max-md:content-open:hidden md:w-sidebar md:shrink-0 md:pb-2">
      <ListArea
        label={texts.notes}
        header={header}
        search={<SearchRow texts={texts} />}
        toolbar={toolbar}
      />
      <div className="px-4 py-2 text-xs text-muted empty:hidden">
        <StorageState
          signIn={
            <a
              href={SIGN_IN_PATH}
              className={`relative text-xs! whitespace-nowrap after:absolute after:-inset-3 ${LINK_BUTTON}`}
            >
              {texts.signIn}
            </a>
          }
        />
      </div>
      <div className="px-2 max-md:hidden">
        <AccountButton visitor={visitor} />
      </div>
    </aside>
  );
}
