/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
 */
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

/** Language with the same format of dates for browsers that do not know the language of the page. */
const SIMILAR_LOCALE = "ru";

/** Writes a time in the language of the page. */
export function describeTime(time: number): string {
  const { lang } = document.documentElement;
  return new Date(time).toLocaleString([lang, SIMILAR_LOCALE], {
    dateStyle: "short",
    timeStyle: "short",
  });
}
