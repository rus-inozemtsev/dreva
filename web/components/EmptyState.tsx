import { ActionButton } from "@/components/ActionButton";
import { Keys } from "@/components/Keys";
import { Tree } from "@/components/Tree";
import type { AppMessages } from "@/lib/app-messages";
import { HINT } from "@/lib/styles";

/** Properties of the message. */
interface EmptyStateProps {
  /** Text under the picture. */
  text: string;
  texts: AppMessages;
  /** True if the button is the main one on the screen. */
  isMain?: boolean;
}

/** Tree with a text and with the button that creates a note. */
export function EmptyState({ text, texts, isMain = false }: EmptyStateProps) {
  return (
    <div className="m-auto flex max-w-xs flex-col items-center px-4 py-12 text-center text-base">
      <Tree className="size-20 text-brand-text" />
      <p className="mt-4 mb-6 text-pretty">{text}</p>
      <ActionButton
        action="createNote"
        className={`ui-button ${isMain ? "ui-button-primary" : "ui-button-secondary"}`}
      >
        {texts.newNote}
        <Keys className={HINT}>N</Keys>
      </ActionButton>
    </div>
  );
}
