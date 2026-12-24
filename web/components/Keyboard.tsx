"use client";

import { runAction } from "@/lib/actions";
import { COMMON_SHORTCUTS } from "@/lib/common-shortcuts";
import { canOpenFolders, chooseFolder } from "@/lib/places";
import { switchPlace } from "@/lib/start";
import { useShortcuts } from "@/lib/use-shortcuts";
import { run } from "@/lib/workspace";

/** Asks the user for a folder and opens it. */
async function openFolder(): Promise<void> {
  const place = await chooseFolder();
  if (place) {
    await switchPlace(place);
  }
}

/** Handles the keys of the working part. */
export function Keyboard() {
  useShortcuts({
    ...COMMON_SHORTCUTS,
    openFolder: () => {
      if (!canOpenFolders()) {
        return false;
      }
      void run(openFolder);
    },
    exportAll: () => runAction("exportAll"),
  });
  return null;
}
