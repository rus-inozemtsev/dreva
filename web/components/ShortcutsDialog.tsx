/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/messages";
import {
  describeShortcut,
  SHORTCUTS,
  type ShortcutName,
} from "@/lib/shortcuts";
import { PRIMARY_BUTTON } from "@/lib/styles";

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

  const rows = [
    ...(Object.keys(SHORTCUTS) as ShortcutName[]).map((name) => ({
      keys: describeShortcut(name),
      text: texts.shortcuts[name],
    })),
    { keys: "↑ ↓ ← →", text: texts.shortcuts.arrows },
    { keys: "[[", text: texts.shortcuts.link },
    { keys: "Esc, Tab", text: texts.shortcuts.leaveEditor },
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={texts.keyboard}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-background p-6 text-foreground backdrop:bg-foreground/30"
    >
      <h2 className="text-xl">{texts.keyboard}</h2>
      <dl className="mt-4 gap-x-8 text-sm sm:columns-2">
        {rows.map(({ keys, text }) => (
          <div key={keys} className="flex break-inside-avoid gap-3 py-1">
            <dt className="w-24 shrink-0 font-semibold whitespace-nowrap">
              {keys}
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => ref.current?.close()}
        className={`mt-6 ${PRIMARY_BUTTON}`}
      >
        {texts.close}
      </button>
    </dialog>
  );
}
