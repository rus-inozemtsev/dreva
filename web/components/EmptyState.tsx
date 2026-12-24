import { ActionButton } from "@/components/ActionButton";
import { Keys } from "@/components/Keys";
import { Tree } from "@/components/Tree";
import type { AppMessages } from "@/lib/app-messages";
import { ACTION_BUTTON } from "@/lib/styles";

/** Properties of the message. */
interface EmptyStateProps {
  /** Text under the picture. */
  text: string;
  texts: AppMessages;
}

/** Tree with a text and with the button that creates a note. */
export function EmptyState({ text, texts }: EmptyStateProps) {
  return (
    <div className="m-auto flex max-w-xs flex-col items-center gap-5 px-4 py-12 text-center text-base text-muted">
      <Tree className="size-20 text-brand-text" />
      <p className="text-pretty">{text}</p>
      <ActionButton action="createNote" className={ACTION_BUTTON}>
        {texts.newNote}
        <Keys className="font-sans text-xs font-normal opacity-70 max-md:hidden pointer-coarse:hidden">
          N
        </Keys>
      </ActionButton>
    </div>
  );
}
