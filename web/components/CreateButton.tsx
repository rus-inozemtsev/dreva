"use client";

import type { ComponentProps } from "react";
import { ActionButton } from "@/components/ActionButton";
import { useContents } from "@/lib/contents";
import { openFile, stage } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Properties of the button. */
interface CreateButtonProps extends Omit<
  ComponentProps<typeof ActionButton>,
  "action"
> {
  /** True if the message about an empty storage is shown only for a storage without folders. */
  countsFolders?: boolean;
}

/**
 * Permanent button that creates a note.
 *
 * - is the main button while the storage has files
 * - is a secondary button while a message with its own main button is shown
 */
export function CreateButton({
  countsFolders = false,
  className = "",
  ...props
}: CreateButtonProps) {
  const { folders, notes, tables } = useContents();
  const current = useStore(stage);
  const file = useStore(openFile);
  const count =
    notes.length + tables.length + (countsFolders ? folders.length : 0);
  const isSecondary =
    current !== "loading" && (current !== "ready" || (count === 0 && !file));
  return (
    <ActionButton
      action="createNote"
      className={`ui-button ${isSecondary ? "ui-button-secondary" : "ui-button-primary"} ${className}`}
      {...props}
    />
  );
}
