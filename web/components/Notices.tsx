"use client";

import { Icon } from "@/components/Icon";
import { undoRemoval, useRemoval } from "@/lib/removal";
import { notice } from "@/lib/state";
import { useStore } from "@/lib/store";
import { HINT, NOTICE } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import { useShortcutText } from "@/lib/use-shortcuts";

/** Message at the bottom of the window: the result of an action, or a deletion that can be undone. */
export function Notices() {
  const texts = useTexts();
  const current = useStore(notice);
  const { canUndo } = useRemoval();
  const undoKeys = useShortcutText("undo");
  if (current) {
    return (
      <div role={current.isError ? "alert" : "status"} className={NOTICE}>
        <span className={current.isError ? "text-danger" : ""}>
          {current.text}
        </span>
        <button
          type="button"
          aria-label={texts.close}
          onClick={() => notice.set(null)}
          className="ui-button ui-button-quiet ui-button-icon"
        >
          <Icon name="close" />
        </button>
      </div>
    );
  }
  if (!canUndo) {
    return null;
  }
  return (
    <div role="status" className={NOTICE}>
      {texts.deleted}
      <button
        type="button"
        onClick={() => undoRemoval()}
        className="ui-button ui-button-quiet"
      >
        {texts.undo}
        <kbd className={HINT}>{undoKeys}</kbd>
      </button>
    </div>
  );
}
