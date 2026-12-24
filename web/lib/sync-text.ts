import type { AppMessages } from "@/lib/app-messages";
import type { SyncStatus } from "@/lib/sync/syncer";

/** Returns true if the synchronization waits for a decision of the user. */
export function needsUser(status: SyncStatus): boolean {
  return status.state === "failed"
    ? status.error === "signedOut" || status.error === "otherAccount"
    : status.state === "done" && status.report.deletions !== null;
}

/** Returns the state of the synchronization in a few words. */
export function describeSync(texts: AppMessages, status: SyncStatus): string {
  if (needsUser(status)) {
    return texts.syncWaits;
  }
  if (status.state === "failed") {
    return status.error === "offline" ? texts.syncOffline : texts.syncFailed;
  }
  return { off: texts.syncOff, syncing: texts.syncing, done: texts.synced }[
    status.state
  ];
}
