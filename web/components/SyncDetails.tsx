"use client";

import type { ReactNode } from "react";
import { SyncReport } from "@/components/SyncReport";
import { account } from "@/lib/account";
import { openPlace } from "@/lib/places";
import { useStore } from "@/lib/store";
import { describeSync } from "@/lib/sync-text";
import { describeTime } from "@/lib/time";
import { syncedAt, syncStatus } from "@/lib/sync/syncer";
import { errorText, useTexts } from "@/lib/texts";
import { currentStorage, setSync } from "@/lib/open-storage";
import { run } from "@/lib/workspace";

/** Section of the settings about the synchronization of the open storage. */
export function SyncDetails({ server }: { server: string }) {
  const texts = useTexts();
  const user = useStore(account);
  const place = useStore(openPlace);
  const status = useStore(syncStatus);
  const time = useStore(syncedAt);
  if (!user) {
    return (
      <>
        <h3>{texts.syncTitle}</h3>
        <p>
          {place?.handle
            ? texts.folderHint
            : `${texts.onlyHere}. ${texts.onlyHereHint}`}
        </p>
      </>
    );
  }
  const userName = user.name?.trim();
  const isOn = status.state !== "off";
  const rows: [string, ReactNode][] = [
    [
      texts.account,
      userName ? (
        <>
          {userName}
          <span className="block text-muted">{user.email}</span>
        </>
      ) : (
        user.email
      ),
    ],
    [texts.notes, place?.handle?.name ?? texts.inBrowser],
    [texts.server, server],
    [texts.lastSync, time === null ? texts.notYet : describeTime(time)],
  ];
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h3>{texts.syncTitle}</h3>
        <p role="status" className="text-muted">
          {describeSync(texts, status)}
        </p>
      </div>
      <dl className="flex flex-col gap-2">
        {rows.map(([name, value]) => (
          <div
            key={name}
            className="flex flex-col gap-x-4 sm:flex-row sm:justify-between"
          >
            <dt className="shrink-0 text-muted">{name}</dt>
            <dd className="min-w-0 wrap-anywhere sm:text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {status.state === "failed" && (
        <p role="alert" className="ui-error">
          {errorText(texts, status.error)}
        </p>
      )}
      <SyncReport status={status} />
      <p className="text-muted">
        {place?.handle && !isOn ? texts.syncAbout : texts.syncNote}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {isOn ? (
          <button
            type="button"
            disabled={status.state === "syncing"}
            onClick={() => void currentStorage().syncer?.run()}
            className="ui-button ui-button-secondary"
          >
            {status.state === "failed" ? texts.retry : texts.syncNow}
          </button>
        ) : (
          place && (
            <button
              type="button"
              onClick={() => void run(() => setSync(true))}
              className="ui-button ui-button-secondary"
            >
              {texts.syncOn}
            </button>
          )
        )}
        {isOn && place?.handle && (
          <button
            type="button"
            onClick={() => void run(() => setSync(false))}
            className="ui-button ui-button-quiet"
          >
            {texts.stopSync}
          </button>
        )}
      </div>
    </>
  );
}
