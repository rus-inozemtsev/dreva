"use client";

import type { ReactNode } from "react";
import { account, isExpired } from "@/lib/account";
import { useContents } from "@/lib/contents";
import { openPlace } from "@/lib/places";
import { stage } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";

/** Line at the bottom of the list with a warning that the notes are only in this browser. The narrow panel has no warning. */
export function StorageState({ signIn }: { signIn: ReactNode }) {
  const texts = useTexts();
  const place = useStore(openPlace);
  const user = useStore(account);
  const hasExpired = useStore(isExpired);
  const { notes, tables } = useContents();
  const isEmpty = notes.length + tables.length === 0;
  const isReady = useStore(stage) === "ready";
  if (!isReady || user || hasExpired || place?.handle || isEmpty) {
    return null;
  }
  return (
    <p className="compact:hidden" title={texts.onlyHereHint}>
      {texts.onlyHere} {signIn}
    </p>
  );
}
