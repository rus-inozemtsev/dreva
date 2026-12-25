"use client";

import { AccountRow } from "@/components/AccountRow";
import { useAccount, type Visitor } from "@/lib/account";
import { useTexts } from "@/lib/texts";
import { useSyncState } from "@/lib/use-sync-state";

/** Properties of the button. */
interface AccountButtonProps {
  visitor: Visitor;
  isCompact?: boolean;
}

/** Button of the menu with the user of the browser. */
export function AccountButton({ visitor, isCompact }: AccountButtonProps) {
  const texts = useTexts();
  const user = useAccount(visitor);
  const sync = useSyncState();
  return (
    <AccountRow
      name={user && (user.name?.trim() || user.email || texts.account)}
      guestLabel={texts.notSignedIn}
      label={texts.account}
      problem={sync?.hasProblem ? sync.text : undefined}
      isCompact={isCompact}
    />
  );
}
