"use client";

import { ActionButton } from "@/components/ActionButton";
import { useSyncState } from "@/lib/use-sync-state";

/** Item of the menu with the state of the synchronization that opens its details. */
export function SyncItem() {
  const sync = useSyncState();
  return (
    sync && (
      <ActionButton
        action="openSettings"
        className={`ui-menu-item ${sync.hasProblem ? "text-danger" : ""}`}
      >
        {sync.text}
      </ActionButton>
    )
  );
}
