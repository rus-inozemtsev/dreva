"use client";

import type { ReactNode } from "react";
import { account, isExpired } from "@/lib/account";
import { runAction } from "@/lib/actions";
import { useContents } from "@/lib/contents";
import { stage } from "@/lib/state";
import { openPlace } from "@/lib/places";
import { useStore } from "@/lib/store";
import { describeSync, needsUser } from "@/lib/sync-text";
import { syncStatus } from "@/lib/sync/syncer";
import { useTexts } from "@/lib/texts";

/** Line at the bottom of the list: where the notes are, or whether they match the account. */
export function StorageState({ signIn }: { signIn: ReactNode }) {
  const texts = useTexts();
  const status = useStore(syncStatus);
  const place = useStore(openPlace);
  const user = useStore(account);
  const hasExpired = useStore(isExpired);
  const { notes, tables } = useContents();
  if (useStore(stage) !== "ready") {
    return null;
  }
  if (user && !hasExpired) {
    const isWrong =
      needsUser(status) ||
      (status.state === "failed" && status.error !== "offline");
    return (
      <button
        type="button"
        onClick={() => runAction("openSettings")}
        className={`max-w-full truncate rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:min-h-touch ${isWrong ? "text-danger" : ""}`}
      >
        {describeSync(texts, status)}
      </button>
    );
  }
  if (!hasExpired && (place?.handle || notes.length + tables.length === 0)) {
    return null;
  }
  return (
    <p title={hasExpired ? undefined : texts.onlyHereHint}>
      {hasExpired ? texts.signedOutSync : texts.onlyHere} {signIn}
    </p>
  );
}
