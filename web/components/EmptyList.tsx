"use client";

import type { ReactNode } from "react";
import { useContents } from "@/lib/contents";
import { stage } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Shows its contents on a narrow screen while the storage has nothing in it. */
export function EmptyList({ children }: { children: ReactNode }) {
  const { folders, notes, tables } = useContents();
  const isEmpty = folders.length + notes.length + tables.length === 0;
  return useStore(stage) === "ready" && isEmpty ? (
    <div className="md:hidden">{children}</div>
  ) : null;
}
