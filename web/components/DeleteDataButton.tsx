"use client";

import type { ReactNode } from "react";
import { deleteData } from "@/lib/erase";
import { run } from "@/lib/workspace";

/** Button that deletes the notes of this browser after a question. */
export function DeleteDataButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => void run(deleteData)}
      className="ui-button ui-button-quiet text-danger"
    >
      {children}
    </button>
  );
}
