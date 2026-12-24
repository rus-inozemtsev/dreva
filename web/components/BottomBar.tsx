/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/env
 */
import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";
import type { AppMessages } from "@/lib/app-messages";
import { ACTION_BUTTON } from "@/lib/styles";

/** Styles of an item of the bar. */
const ITEM =
  "flex h-touch min-w-20 flex-col items-center justify-center gap-0.5 rounded-control px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset";

/** Bar with the main actions at the bottom of a narrow screen. It is hidden while the user types on a touch screen. */
export function BottomBar({ texts }: { texts: AppMessages }) {
  return (
    <div
      data-bottom-bar
      className="col-span-full flex h-(--bottom-bar) items-center gap-1 border-t border-line bg-background pr-[max(1rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(0.5rem,env(safe-area-inset-left))] md:hidden pointer-coarse:group-has-[input:focus,.cm-content:focus]:hidden"
    >
      <ActionButton action="showList" className={ITEM}>
        <Icon name="note" />
        {texts.notes}
      </ActionButton>
      <ActionButton action="search" className={ITEM}>
        <Icon name="search" />
        {texts.search}
      </ActionButton>
      <ActionButton action="createNote" className={`ml-auto ${ACTION_BUTTON}`}>
        <Icon name="plus" />
        {texts.create}
      </ActionButton>
    </div>
  );
}
