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
      className="m-auto w-full max-w-md rounded-2xl bg-background p-6 text-foreground backdrop:bg-foreground/30"
    >
      <h2 className="text-2xl">{texts.keyboard}</h2>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
        {rows.map(({ keys, text }) => (
          <div key={keys} className="contents">
            <dt className="font-heading text-base font-semibold whitespace-nowrap">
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
