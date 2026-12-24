"use client";

import type { Messages } from "@/lib/messages";
import { useShortcutText } from "@/lib/shortcuts";
import { KEY, TOOL_BUTTON } from "@/lib/styles";

/** Properties of the message about a deletion. */
interface UndoNoticeProps {
  texts: Messages["workspace"];
  onUndo: () => void;
}

/** Message at the bottom of the window with a button that returns the deleted item. */
export function UndoNotice({ texts, onUndo }: UndoNoticeProps) {
  const keys = useShortcutText("undo");
  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-panel border border-line bg-surface py-1.5 pr-1.5 pl-4 text-sm shadow-lg"
    >
      {texts.deleted}
      <button
        type="button"
        onClick={onUndo}
        className={`text-foreground! ${TOOL_BUTTON}`}
      >
        {texts.undo}
        <kbd className={KEY}>{keys}</kbd>
      </button>
    </div>
  );
}
