/**
 * @see https://react.dev/reference/react/useEffect#fetching-data-with-effects
 */
import { useEffect, useState } from "react";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents, FoundNote } from "@/lib/types";
import { useDebounced } from "@/lib/use-debounced";
import { currentNotes } from "@/lib/workspace";

/** Pause in typing after which the search starts, in milliseconds. */
const DELAY = 200;

/** Result of the search. */
interface Search {
  /** Text for which the notes are found. It is empty without a search. */
  query: string;
  /** Found notes. They are null until the first search ends. */
  found: FoundNote[] | null;
}

/** Finds the notes for the text of the search field, and finds them again when the files change. */
export function useSearch(contents: Contents): Search {
  const text = useStore(searchText).trim();
  const settled = useDebounced(text, DELAY);
  const query = text && settled;
  const [found, setFound] = useState<FoundNote[] | null>(null);

  useEffect(() => {
    if (!query) {
      return;
    }
    let isCurrent = true;
    currentNotes()
      .files.search(query)
      .then(
        (notes) => {
          if (isCurrent) {
            setFound(notes);
          }
        },
        (error) => console.error("The search has failed:", error),
      );
    return () => {
      isCurrent = false;
    };
  }, [query, contents]);

  return { query, found };
}
