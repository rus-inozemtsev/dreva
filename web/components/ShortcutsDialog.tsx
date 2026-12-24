/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/messages";
import {
  describeKeys,
  describeShortcut,
  SHORTCUTS,
  type ShortcutName,
} from "@/lib/shortcuts";
import { ACTION_BUTTON, KEY } from "@/lib/styles";

/** Properties of the list of key combinations. */
interface ShortcutsDialogProps {
  texts: Messages["workspace"];
  onClose: () => void;
}

/** Dialog with the key combinations of the notes page. */
export function ShortcutsDialog({ texts, onClose }: ShortcutsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const rows: { keys: string[]; text: string }[] = [
    ...(Object.keys(SHORTCUTS) as ShortcutName[]).map((name) => ({
      keys: describeShortcut(name),
      text: texts.shortcuts[name],
    })),
    { keys: ["↑", "↓", "←", "→"], text: texts.shortcuts.arrows },
    { keys: ["[["], text: texts.shortcuts.link },
    { keys: [describeKeys("⌘↩")], text: texts.shortcuts.submit },
    { keys: ["Esc", "Tab"], text: texts.shortcuts.leaveEditor },
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={texts.keyboard}
      className="m-auto w-[calc(100%-2rem)] max-w-dialog-wide rounded-panel bg-background p-5 text-sm text-foreground shadow-xl backdrop:bg-foreground/30 sm:p-6"
    >
      <h2 className="text-lg">{texts.keyboard}</h2>
      <dl className="my-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2">
        {rows.map(({ keys, text }) => (
          <div key={text} className="contents">
            <dt className="flex gap-1">
              {keys.map((key) => (
                <kbd key={key} className={KEY}>
                  {key}
                </kbd>
              ))}
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog">
        <button type="submit" className={ACTION_BUTTON}>
          {texts.close}
        </button>
      </form>
    </dialog>
  );
}
