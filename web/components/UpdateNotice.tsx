"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locales";
import {
  activate,
  saveOfflineLanguage,
  watchServiceWorker,
} from "@/lib/service-worker";
import { stage } from "@/lib/state";
import { NOTICES } from "@/lib/styles";
import { currentNotes } from "@/lib/workspace";

/** Properties of the message about a new version. */
interface UpdateNoticeProps {
  locale: Locale;
  text: string;
  action: string;
}

/** Saves the open notes and starts the new version. */
async function update(worker: ServiceWorker): Promise<void> {
  if (stage.get() === "ready") {
    await currentNotes().saveAll();
  }
  activate(worker);
}

/** Runs the service worker and shows a button when its new version is ready. */
export function UpdateNotice({ locale, text, action }: UpdateNoticeProps) {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => watchServiceWorker(setWorker), []);
  useEffect(() => {
    saveOfflineLanguage(locale).catch(() => {});
  }, [locale]);

  if (!worker) {
    return null;
  }
  return (
    <div className={NOTICES}>
      <div role="status" className="ui-notice">
        {text}
        <button
          type="button"
          onClick={() => void update(worker)}
          className="ui-button ui-button-quiet"
        >
          {action}
        </button>
      </div>
    </div>
  );
}
