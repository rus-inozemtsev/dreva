/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { ACCOUNT_MENU } from "@/lib/element-ids";

/** Properties of the button. */
interface AccountRowProps {
  /** Name of the user, or null without an account. */
  name: string | null;
  /** Text in place of the name without an account. */
  guestLabel: string;
  /** Name of the menu for screen readers. */
  label: string;
  /** Problem that the user should see in the menu. It is marked with a dot. */
  problem?: string;
  /** True if only the circle is visible. */
  isCompact?: boolean;
}

/** Button with the circle and the name of the user that opens the menu of the account. */
export function AccountRow({
  name,
  guestLabel,
  label,
  problem,
  isCompact = false,
}: AccountRowProps) {
  const text = name ?? guestLabel;
  const title = problem ? `${text}. ${problem}` : text;
  return (
    <button
      type="button"
      popoverTarget={ACCOUNT_MENU}
      aria-label={`${label}: ${title}`}
      title={title}
      className={`flex h-touch shrink-0 items-center rounded-control text-left outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 ${isCompact ? "w-touch justify-center" : "w-full gap-2.5 px-2 compact:justify-center compact:px-0"}`}
    >
      <span className="relative flex shrink-0">
        <Avatar name={name} />
        {problem && (
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-background bg-danger" />
        )}
      </span>
      {!isCompact && (
        <>
          <span className="min-w-0 truncate compact:hidden">{text}</span>
          <Icon name="choose" className="ml-auto text-faint compact:hidden" />
        </>
      )}
    </button>
  );
}
