"use client";

import { Dialog } from "@/components/Dialog";
import { question } from "@/lib/state";
import { useStore } from "@/lib/store";
import { ACTION_BUTTON, DANGER_BUTTON, TOOL_BUTTON } from "@/lib/styles";
import { useTexts } from "@/lib/texts";

/** Window with a question that waits for an answer of the user. */
export function Question() {
  const texts = useTexts();
  const current = useStore(question);
  if (!current) {
    return null;
  }
  const { title, text, confirm, isDangerous, decline, onAnswer } = current;
  return (
    <Dialog title={title} onClose={() => onAnswer(null)}>
      {text && <p className="mt-2 wrap-anywhere">{text}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          autoFocus
          onClick={() => onAnswer(true)}
          className={isDangerous ? DANGER_BUTTON : ACTION_BUTTON}
        >
          {confirm}
        </button>
        {decline && (
          <button
            type="button"
            onClick={() => onAnswer(false)}
            className={TOOL_BUTTON}
          >
            {decline}
          </button>
        )}
        <button
          type="button"
          onClick={() => onAnswer(null)}
          className={TOOL_BUTTON}
        >
          {texts.cancel}
        </button>
      </div>
    </Dialog>
  );
}
