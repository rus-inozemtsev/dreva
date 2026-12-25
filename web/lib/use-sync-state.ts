import { account, isExpired } from "@/lib/account";
import { stage } from "@/lib/state";
import { useStore } from "@/lib/store";
import { syncStatus } from "@/lib/sync/syncer";
import { describeSync, needsUser } from "@/lib/sync-text";
import { useTexts } from "@/lib/texts";

/** State of the synchronization for the user. */
interface SyncState {
  text: string;
  /** True if the synchronization has stopped and the user should know about it. */
  hasProblem: boolean;
}

/** Returns the state of the synchronization with the account, or null without an account and without an open storage. */
export function useSyncState(): SyncState | null {
  const texts = useTexts();
  const status = useStore(syncStatus);
  const user = useStore(account);
  const hasExpired = useStore(isExpired);
  if (useStore(stage) !== "ready") {
    return null;
  }
  if (hasExpired) {
    return { text: texts.signedOutSync, hasProblem: true };
  }
  if (!user) {
    return null;
  }
  const hasFailed = status.state === "failed" && status.error !== "offline";
  return {
    text: describeSync(texts, status),
    hasProblem: hasFailed || needsUser(status),
  };
}
