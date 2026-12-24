/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
"use client";

import { Icon } from "@/components/Icon";
import { useAccount, type Visitor } from "@/lib/account";
import { ACCOUNT_MENU } from "@/lib/element-ids";
import { initials } from "@/lib/initials";

/** Properties of the button. */
interface AccountButtonProps {
  visitor: Visitor;
  /** Name of the menu. */
  label: string;
}

/** Button of the menu with the circle of the user, or with an icon without an account. */
export function AccountButton({ visitor, label }: AccountButtonProps) {
  const user = useAccount(visitor);
  if (!user) {
    return (
      <button
        type="button"
        popoverTarget={ACCOUNT_MENU}
        aria-label={label}
        title={label}
        className="ui-button ui-button-quiet ui-button-icon"
      >
        <Icon name="menu" />
      </button>
    );
  }
  const name = user.name?.trim() || user.email || label;
  return (
    <button
      type="button"
      popoverTarget={ACCOUNT_MENU}
      aria-label={`${label}: ${name}`}
      title={name}
      className="flex shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:size-touch"
    >
      <span className="ui-avatar ui-avatar-own">{initials(name)}</span>
    </button>
  );
}
