import { ActionButton } from "@/components/ActionButton";
import { EmptyList } from "@/components/EmptyList";
import { EmptyState } from "@/components/EmptyState";
import { FolderTools } from "@/components/FolderTools";
import { Icon } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import { ListArea } from "@/components/ListArea";
import { ListButton } from "@/components/ListButton";
import { PlaceName } from "@/components/PlaceName";
import { SearchField } from "@/components/SearchField";
import { StorageState } from "@/components/StorageState";
import type { AppMessages } from "@/lib/app-messages";
import { PLACE_MENU } from "@/lib/element-ids";
import { SIGN_IN_PATH } from "@/lib/locales";
import { ACTION_BUTTON, HINT, LINK_BUTTON, TOOL_BUTTON } from "@/lib/styles";

/** Panel with the search, the folders and the notes. On a narrow screen it takes the whole width. */
export function Sidebar({ texts }: { texts: AppMessages }) {
  const search = (
    <div className="flex gap-2 pt-3">
      <div className="relative min-w-0 flex-1">
        <SearchField label={texts.search} />
        <Icon
          name="search"
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
        />
        <Keys
          className={`pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 text-muted peer-placeholder-shown:md:block peer-focus:hidden! ${HINT}`}
        >
          /
        </Keys>
      </div>
      <ActionButton
        action="createNote"
        aria-label={texts.newNote}
        title={texts.newNote}
        className={`px-2.5! max-md:hidden ${ACTION_BUTTON}`}
      >
        <Icon name="plus" />
      </ActionButton>
    </div>
  );

  const toolbar = (
    <>
      <div className="-mr-1 flex items-center">
        <button
          type="button"
          popoverTarget={PLACE_MENU}
          className={`-ml-0.5 min-w-0 shrink! ${TOOL_BUTTON}`}
        >
          <span className="truncate">
            <PlaceName browserName={texts.inBrowser} />
          </span>
          <Icon name="chevron" className="size-3 rotate-90" />
        </button>
        <span className="flex-1" />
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
      <FolderTools />
      <EmptyList>
        <EmptyState text={texts.emptyTitle} texts={texts} />
      </EmptyList>
    </>
  );

  return (
    <aside className="col-span-full flex min-h-0 flex-col border-line pl-[env(safe-area-inset-left)] max-md:content-open:hidden md:col-span-1 md:border-r md:bg-hover/40">
      <ListArea label={texts.notes} search={search} toolbar={toolbar} />
      <div className="px-5 py-2.5 text-xs text-muted empty:hidden">
        <StorageState
          signIn={
            <a
              href={SIGN_IN_PATH}
              className={`text-xs! whitespace-nowrap ${LINK_BUTTON}`}
            >
              {texts.signIn}
            </a>
          }
        />
      </div>
      <div className="flex flex-col border-t border-line p-2 max-md:hidden">
        <ActionButton action="openShortcuts" className={TOOL_BUTTON}>
          <Icon name="keys" />
          {texts.keyboard}
          <Keys className={`ml-auto ${HINT}`}>?</Keys>
        </ActionButton>
        <ActionButton action="openSettings" className={TOOL_BUTTON}>
          <Icon name="settings" />
          {texts.settings}
        </ActionButton>
      </div>
    </aside>
  );
}
