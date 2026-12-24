"use client";

import { Icon } from "@/components/Icon";
import { useAccount, type Visitor } from "@/lib/account";

/** Properties of the name. */
interface AccountNameProps {
  visitor: Visitor;
  /** Name of the menu for a visitor without an account. */
  label: string;
}

/** First letter and name of the user, or the icon of the menu without an account. */
export function AccountName({ visitor, label }: AccountNameProps) {
  const user = useAccount(visitor);
  if (!user) {
    return (
      <>
        <Icon name="menu" />
        <span className="sr-only">{label}</span>
      </>
    );
  }
  const name = user.name?.trim() || user.email || label;
  return (
    <>
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background uppercase"
      >
        {name[0]}
      </span>
      <span className="truncate max-sm:sr-only">{name}</span>
    </>
  );
}
