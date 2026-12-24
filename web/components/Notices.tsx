"use client";

import { Icon } from "@/components/Icon";
import { undoRemoval, useRemoval } from "@/lib/removal";
import { notice, type Notice } from "@/lib/state";
import { useStore } from "@/lib/store";
import { HINT, NOTICES } from "@/lib/styles";
import { useTexts } from "@/lib/texts";
import { useShortcutText } from "@/lib/use-shortcuts";

/** Message about the result of an action. */
function Message({ text, isError }: Notice) {
  const texts = useTexts();
  return (
    <div role={isError ? "alert" : "status"} className="ui-notice">
      <span className={isError ? "text-danger" : ""}>{text}</span>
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

/** Message about a deletion that can be undone. */
function Undo() {
  const texts = useTexts();
  const keys = useShortcutText("undo");
  return (
    <div role="status" className="ui-notice">
      {texts.deleted}
      <button
        type="button"
        onClick={() => undoRemoval()}
        className="ui-button ui-button-quiet"
      >
        {texts.undo}
        <kbd className={HINT}>{keys}</kbd>
      </button>
    </div>
  );
}

/** Messages at the bottom of the window. */
export function Notices() {
  const current = useStore(notice);
  const { canUndo } = useRemoval();
  if (!current && !canUndo) {
    return null;
  }
  return (
    <div className={NOTICES}>
      {current && <Message {...current} />}
      {canUndo && <Undo />}
    </div>
  );
}
