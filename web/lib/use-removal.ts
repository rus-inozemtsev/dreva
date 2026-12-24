/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 */
import { useEffect, useEffectEvent, useState } from "react";

/** Time during which a deletion can be undone, in milliseconds. */
const UNDO_TIME = 10_000;

/** Deletion that the user can undo. */
interface Removal {
  /** Identifier of the deleted item. */
  id: string;
  /** Deletes the item. */
  onCommit: () => Promise<void>;
  /** Runs after the user returns the item. */
  onUndo: () => void;
}

/**
 * Delays a deletion so that the user can undo it.
 *
 * - hides the item at once
 * - deletes it when the time is over, when the next deletion starts or when the page closes
 * - shows the item again if the deletion is undone or fails
 */
export function useRemoval() {
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);

  const show = (id: string) =>
    setHidden((ids) => ids.filter((item) => item !== id));

  /** Deletes the item that waits for the end of the time. */
  const finish = async () => {
    if (removal) {
      setRemoval(null);
      await removal.onCommit();
      show(removal.id);
    }
  };

  /** Hides an item and starts the time of its deletion. */
  const start = (next: Removal) => {
    void finish();
    setHidden((ids) => [...ids, next.id]);
    setRemoval(next);
  };

  /** Returns the hidden item. The result is false if there is no such item. */
  const undo = (): boolean => {
    if (!removal) {
      return false;
    }
    setRemoval(null);
    show(removal.id);
    removal.onUndo();
    return true;
  };

  const handleEnd = useEffectEvent(() => void finish());

  useEffect(() => {
    if (removal) {
      const timer = setTimeout(() => handleEnd(), UNDO_TIME);
      return () => clearTimeout(timer);
    }
  }, [removal]);

  useEffect(() => {
    const listener = () => handleEnd();
    window.addEventListener("pagehide", listener);
    return () => window.removeEventListener("pagehide", listener);
  }, []);

  return { hidden, canUndo: removal !== null, start, undo, finish };
}
