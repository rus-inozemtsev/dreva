/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */
"use client";

import { type ReactNode, useState } from "react";
import { allowDrop, type DroppedItem, readDrop, startDrag } from "@/lib/drag";

/** Properties of a button of the tree. */
interface TreeButtonProps {
  /** Folder or note that the button stands for. */
  item: DroppedItem;
  isCurrent?: boolean;
  isExpanded?: boolean;
  onSelect: () => void;
  /** Handles an item that is dropped on the button. Without it nothing can be dropped. */
  onDropItem?: (item: DroppedItem) => void;
  children: ReactNode;
}

/** Folder or note of the tree that can be dragged. */
export function TreeButton({
  item,
  isCurrent,
  isExpanded,
  onSelect,
  onDropItem,
  children,
}: TreeButtonProps) {
  const [isTarget, setIsTarget] = useState(false);
  return (
    <button
      type="button"
      aria-current={isCurrent ? "page" : undefined}
      aria-expanded={isExpanded}
      onClick={onSelect}
      draggable
      onDragStart={(event) => startDrag(event, item)}
      onDragOver={(event) => {
        if (onDropItem) {
          event.stopPropagation();
          setIsTarget(allowDrop(event));
        }
      }}
      onDragLeave={() => setIsTarget(false)}
      onDrop={(event) => {
        if (onDropItem) {
          event.stopPropagation();
          setIsTarget(false);
          const dropped = readDrop(event);
          if (dropped) {
            onDropItem(dropped);
          }
        }
      }}
      className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2 py-1 text-left text-base outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-foreground/30 aria-[current=page]:bg-line/60 ${isTarget ? "ring-2 ring-danger" : ""}`}
    >
      {children}
    </button>
  );
}
