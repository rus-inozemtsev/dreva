"use client";

import type { ReactNode } from "react";
import { deleteData } from "@/lib/erase";
import { TOOL_BUTTON } from "@/lib/styles";
import { run } from "@/lib/workspace";

/** Button that deletes the notes of this browser after a question. */
export function DeleteDataButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => void run(deleteData)}
      className={`text-danger! ${TOOL_BUTTON}`}
    >
      {children}
    </button>
  );
}
