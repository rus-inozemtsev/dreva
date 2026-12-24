"use client";

import { AccountRow } from "@/components/AccountRow";
import { useAccount, type Visitor } from "@/lib/account";
import { useTexts } from "@/lib/texts";

/** Properties of the button. */
interface AccountButtonProps {
  visitor: Visitor;
  isCompact?: boolean;
}

/** Button of the menu with the user of the browser. */
export function AccountButton({ visitor, isCompact }: AccountButtonProps) {
  const texts = useTexts();
  const user = useAccount(visitor);
  return (
    <AccountRow
      name={user && (user.name?.trim() || user.email || texts.account)}
      guestLabel={texts.notSignedIn}
      label={texts.account}
      isCompact={isCompact}
    />
  );
}
