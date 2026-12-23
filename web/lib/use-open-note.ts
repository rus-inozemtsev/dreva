/**
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 * @see https://nextjs.org/docs/app/api-reference/functions/use-search-params
 */
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loadNote, NoteSession } from "@/lib/note-session";

/** Name of the address parameter with the open note. */
const PARAMETER = "note";

/** Opens a note, or closes the open one, and adds a step to the browser history. */
export function openNote(id: string | null): void {
  const { pathname } = window.location;
  window.history.pushState(
    null,
    "",
    id ? `${pathname}?${PARAMETER}=${id}` : pathname,
  );
}

/**
 * Loads the note from the address of the page.
 *
 * - starts loading when the address changes
 * - returns the identifier, the loaded note and whether the loading failed
 */
export function useOpenNote() {
  const id = useSearchParams().get(PARAMETER);
  const [result, setResult] = useState<{
    id: string;
    session: NoteSession | null;
  } | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }
    let isCurrent = true;
    const finish = (session: NoteSession | null) => {
      if (isCurrent) {
        setResult({ id, session });
      }
    };
    loadNote(id).then(
      (note) => finish(new NoteSession(note)),
      () => finish(null),
    );
    return () => {
      isCurrent = false;
      setResult(null);
    };
  }, [id]);

  const loaded = result?.id === id ? result : null;
  return {
    id,
    session: loaded?.session ?? null,
    hasFailed: loaded !== null && loaded.session === null,
  };
}
