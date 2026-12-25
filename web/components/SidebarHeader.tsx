"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { ListButton } from "@/components/ListButton";
import { SIDEBAR_BUTTON } from "@/lib/element-ids";
import { isSidebarCompact, toggleSidebar } from "@/lib/sidebar";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import { useShortcutText } from "@/lib/use-shortcuts";

/** Properties of the row. */
interface SidebarHeaderProps {
  /** Button with the name of the place of the notes. */
  place: ReactNode;
  /** Element at the end of the row on a narrow screen of the browser. */
  end?: ReactNode;
}

/**
 * First row of the side panel.
 *
 * - makes the panel narrow or wide
 * - shows the place of the notes and the button that creates a note
 * - shows the button of the search instead of the place in the narrow panel
 */
export function SidebarHeader({ place, end }: SidebarHeaderProps) {
  const texts = useTexts();
  const isCompact = useStore(isSidebarCompact);
  const keys = useShortcutText("toggleSidebar");
  const label = isCompact ? texts.widePanel : texts.compactPanel;
  return (
    <div className="flex shrink-0 items-center gap-1 compact:flex-wrap compact:gap-0 compact:pointer-coarse:flex-col">
      <button
        type="button"
        id={SIDEBAR_BUTTON}
        aria-label={label}
        aria-expanded={!isCompact}
        title={`${label} ${keys}`.trim()}
        onClick={toggleSidebar}
        className="ui-button ui-button-quiet ui-button-icon in-browser:max-md:hidden"
      >
        <Icon name="panel" />
      </button>
      <span className="flex min-w-0 compact:hidden">{place}</span>
      <span className="ml-auto flex shrink-0 in-browser:max-md:hidden compact:ml-0">
        <ListButton
          action="createNote"
          icon="plus"
          label={texts.newNote}
          shortcut="newNote"
        />
      </span>
      <span className="hidden compact:flex">
        <ListButton
          action="search"
          icon="search"
          label={texts.search}
          shortcut="search"
        />
      </span>
      {end}
    </div>
  );
}
