"use client";

import { useEffect } from "react";
import type { Visitor } from "@/lib/account";
import { prepareOffline } from "@/lib/offline-files";
import { startWork } from "@/lib/start";
import { restoreSidebar } from "@/lib/sidebar";
import { openFile, stage, type Stage } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import { watchTheme } from "@/lib/theme";

/** States in which a message replaces the notes. */
const MESSAGES: Stage[] = ["locked", "foreign", "unsupported"];

/** Starts the work with the notes of this device, applies the theme and the form of the side panel, and marks what a narrow screen shows. */
export function WorkStart({ visitor }: { visitor: Visitor }) {
  const texts = useTexts();
  const hasMessage = MESSAGES.includes(useStore(stage));
  const isOpen = useStore(openFile) !== null;
  const view = hasMessage ? "message" : isOpen ? "file" : "list";

  useEffect(() => startWork(visitor, texts), [visitor, texts]);

  useEffect(() => watchTheme(), []);

  useEffect(() => restoreSidebar(), []);

  useEffect(() => {
    prepareOffline().catch((error) =>
      console.error("Failed to prepare the work without a connection:", error),
    );
  }, []);

  useEffect(() => {
    document.documentElement.dataset.view = view;
  }, [view]);

  return null;
}
