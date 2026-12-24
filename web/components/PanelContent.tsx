import type { ReactNode } from "react";

/** Part of the main panel under its bar. It scrolls on its own. */
export function PanelContent({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex min-h-full flex-col px-5 py-6 sm:px-8">
        {children}
      </div>
    </div>
  );
}
