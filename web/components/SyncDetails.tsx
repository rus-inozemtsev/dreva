"use client";

import { SyncReport } from "@/components/SyncReport";
import { account } from "@/lib/account";
import { openPlace } from "@/lib/state";
import { useStore } from "@/lib/store";
import { OUTLINE_BUTTON, TOOL_BUTTON } from "@/lib/styles";
import { describeSync, describeTime } from "@/lib/sync-text";
import { syncedAt, syncStatus } from "@/lib/sync/syncer";
import { errorText, useTexts } from "@/lib/texts";
import { currentWorkspace, run, setSync } from "@/lib/workspace";

/** Section of the settings about the synchronization of the open storage. */
export function SyncDetails({ server }: { server: string }) {
  const texts = useTexts();
  const user = useStore(account);
  const place = useStore(openPlace);
  const status = useStore(syncStatus);
  const time = useStore(syncedAt);
  if (!user) {
    return (
      <p>
        {place?.handle
          ? texts.folderHint
          : `${texts.onlyHere}. ${texts.onlyHereHint}`}
      </p>
    );
  }
  const isOn = status.state !== "off";
  const rows = [
    [texts.account, user.email],
    [texts.notes, place?.handle?.name ?? texts.inBrowser],
    [texts.server, server],
    [texts.lastSync, time === null ? texts.notYet : describeTime(time)],
  ];
  return (
    <>
      <p role="status" className="text-muted">
        {describeSync(texts, status)}
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
        {rows.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-muted">{name}</dt>
            <dd className="min-w-0 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {status.state === "failed" && (
        <p role="alert" className="text-danger">
          {errorText(texts, status.error)}
        </p>
      )}
      <SyncReport status={status} />
      <p className="text-muted">
        {place?.handle && !isOn ? texts.syncAbout : texts.syncNote}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        {isOn ? (
          <button
            type="button"
            disabled={status.state === "syncing"}
            onClick={() => void currentWorkspace().syncer?.run()}
            className={OUTLINE_BUTTON}
          >
            {status.state === "failed" ? texts.retry : texts.syncNow}
          </button>
        ) : (
          place && (
            <button
              type="button"
              onClick={() => void run(() => setSync(true))}
              className={OUTLINE_BUTTON}
            >
              {texts.syncOn}
            </button>
          )
        )}
        {isOn && place?.handle && (
          <button
            type="button"
            onClick={() => void run(() => setSync(false))}
            className={TOOL_BUTTON}
          >
            {texts.stopSync}
          </button>
        )}
      </div>
    </>
  );
}
