/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/env
 */
import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";
import type { AppMessages } from "@/lib/app-messages";

/** Styles of an item of the bar. */
const ITEM =
  "flex h-touch min-w-20 flex-col items-center justify-center gap-0.5 rounded-control px-2 text-xs text-muted outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset";

/** Bar with the main actions at the bottom of a narrow screen. It is hidden while the user types on a touch screen. */
export function BottomBar({ texts }: { texts: AppMessages }) {
  return (
    <div
      data-bottom-bar
      className="flex h-(--bottom-bar) shrink-0 items-center gap-1 border-t border-line pr-4 pb-[env(safe-area-inset-bottom)] pl-2 md:hidden pointer-coarse:group-has-[input:focus,.cm-content:focus]:hidden"
    >
      <ActionButton action="showList" className={ITEM}>
        <Icon name="note" />
        {texts.notes}
      </ActionButton>
      <ActionButton action="search" className={ITEM}>
        <Icon name="search" />
        {texts.search}
      </ActionButton>
      <ActionButton
        action="createNote"
        className="ui-button ui-button-secondary ml-auto"
      >
        <Icon name="plus" />
        {texts.create}
      </ActionButton>
    </div>
  );
}
