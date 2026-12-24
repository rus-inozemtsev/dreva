/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory
 */
"use client";

import type { ReactNode } from "react";
import { MENU_ITEM } from "@/lib/styles";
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
      className={`cursor-pointer focus-within:bg-hover ${isFolder ? "pointer-coarse:hidden" : ""} ${MENU_ITEM}`}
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
