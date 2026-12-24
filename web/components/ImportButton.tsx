/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory
 */
"use client";

import type { ReactNode } from "react";
import { importFiles } from "@/lib/transfer";
import { run } from "@/lib/workspace";

/** Properties of the button. */
interface ImportButtonProps {
  /** Lets the user choose a folder instead of files. */
  isFolder?: boolean;
  children: ReactNode;
}

/** Menu item that adds files of the device to the notes. */
export function ImportButton({
  isFolder = false,
  children,
}: ImportButtonProps) {
  return (
    <label
      className={`ui-menu-item cursor-pointer focus-within:bg-hover focus-within:ring-3 focus-within:ring-foreground/30 focus-within:ring-inset ${isFolder ? "pointer-coarse:hidden" : ""}`}
    >
      {children}
      <input
        type="file"
        multiple
        webkitdirectory={isFolder ? "" : undefined}
        className="sr-only"
        onChange={({ target }) => {
          const files = [...(target.files ?? [])];
          target.value = "";
          target.closest<HTMLElement>("[popover]")?.hidePopover();
          void run(() => importFiles(files));
        }}
      />
    </label>
  );
}
