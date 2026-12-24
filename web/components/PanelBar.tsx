/**
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */
import type { ReactNode } from "react";

/** Elements that the browser adds to the bar of the panel. */
export interface BarSlots {
  start?: ReactNode;
  end?: ReactNode;
}

/** Properties of the bar. */
interface PanelBarProps {
  slots?: BarSlots;
  children?: ReactNode;
}

/** Bar with tools at the top of the main panel. It moves the window of the Mac app. */
export function PanelBar({ slots, children }: PanelBarProps) {
  return (
    <header
      data-tauri-drag-region
      className={`@container flex h-bar shrink-0 items-center gap-1 px-3 ${slots || children ? "border-b border-line" : ""}`}
    >
      {slots?.start}
      <div
        data-tauri-drag-region
        className="flex h-full min-w-0 flex-1 items-center gap-1"
      >
        {children}
      </div>
      {slots?.end}
    </header>
  );
}
