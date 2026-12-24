"use client";

import { useAccount, type Visitor } from "@/lib/account";

/** Line of the menu with the email of the user. */
export function AccountEmail({ visitor }: { visitor: Visitor }) {
  const email = useAccount(visitor)?.email;
  return email ? (
    <p className="truncate px-3 pt-1 pb-2 text-xs text-muted">{email}</p>
  ) : null;
}
