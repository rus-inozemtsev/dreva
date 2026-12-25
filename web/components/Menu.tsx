/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/toggle_event
 * @see https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
 */
"use client";

import { type KeyboardEvent, type ReactNode, useRef } from "react";

/** Properties of the menu. */
interface MenuProps {
  id: string;
  label: string;
  /** Position and size of the menu. */
  className: string;
  children: ReactNode;
}

/**
 * Menu over the page.
 *
 * - gives the focus to the first item when it opens
 * - moves the focus with the arrow keys, Home and End
 * - scrolls if the window is lower than the menu
 */
export function Menu({ id, label, className, children }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  /** Returns the visible items. */
  const listItems = () =>
    [
      ...(ref.current?.querySelectorAll<HTMLElement>("a, button, input") ?? []),
    ].filter((item) => item.offsetParent !== null);

  const moveFocus = (event: KeyboardEvent) => {
    const items = listItems();
    const current = items.indexOf(event.target as HTMLElement);
    const next = {
      ArrowDown: items[current + 1],
      ArrowUp: items[current - 1],
      Home: items[0],
      End: items.at(-1),
    }[event.key];
    if (next && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      next.focus();
    }
  };

  return (
    <div
      ref={ref}
      id={id}
      popover="auto"
      role="group"
      aria-label={label}
      onKeyDown={moveFocus}
      onToggle={({ newState }) => {
        if (newState === "open") {
          listItems()[0]?.focus({ preventScroll: true });
        }
      }}
      className={`ui-menu fixed inset-auto max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4.5rem)] overflow-y-auto overscroll-contain ${className}`}
    >
      {children}
    </div>
  );
}
