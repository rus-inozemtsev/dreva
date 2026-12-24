/**
 * @see https://react.dev/reference/react/useMemo
 */
import { useMemo } from "react";
import { isInside } from "@/lib/paths";
import { useRemoval } from "@/lib/removal";
import { allContents } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents } from "@/lib/types";

/** Returns the contents of the storage without the given items and everything inside them. */
function withoutPaths(contents: Contents, paths: string[]): Contents {
  if (paths.length === 0) {
    return contents;
  }
  const isVisible = (id: string) => !paths.some((path) => isInside(id, path));
  return {
    folders: contents.folders.filter(({ id }) => isVisible(id)),
    notes: contents.notes.filter(({ id }) => isVisible(id)),
    tables: contents.tables.filter(({ id }) => isVisible(id)),
    pictures: contents.pictures.filter(isVisible),
  };
}

/** Returns the files of the open storage without the items that are being deleted. */
export function useContents(): Contents {
  const contents = useStore(allContents);
  const { hidden } = useRemoval();
  return useMemo(() => withoutPaths(contents, hidden), [contents, hidden]);
}
