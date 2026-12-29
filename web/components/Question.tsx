"use client";

import { Dialog } from "@/components/Dialog";
import { question } from "@/lib/state";
import { useStore } from "@/lib/store";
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
      {text && <p className="wrap-anywhere">{text}</p>}
      <div className="ui-dialog-buttons">
        <button
          type="button"
          data-focused={isDangerous}
          onClick={() => onAnswer(null)}
          className="ui-button ui-button-quiet"
        >
          {texts.cancel}
        </button>
        {decline && (
          <button
            type="button"
            onClick={() => onAnswer(false)}
            className="ui-button ui-button-quiet"
          >
            {decline}
          </button>
        )}
        <button
          type="button"
          data-focused={!isDangerous}
          onClick={() => onAnswer(true)}
          className={
            isDangerous
              ? "ui-button ui-button-danger"
              : "ui-button ui-button-primary"
          }
        >
          {confirm}
        </button>
      </div>
    </Dialog>
  );
}
