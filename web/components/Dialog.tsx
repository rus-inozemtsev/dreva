/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import {
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
  useRef,
} from "react";
import { ApiError } from "@/lib/api";
import { errorText, type Messages } from "@/lib/messages";
import { isCommand } from "@/lib/shortcuts";
import { ACTION_BUTTON, TOOL_BUTTON } from "@/lib/styles";

/** Properties of the dialog. */
interface DialogProps {
  title: string;
  texts: Messages["workspace"];
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Modal form that closes after a successful submission and shows an error otherwise. */
export function Dialog({
  title,
  texts,
  onSubmit,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, submit, isPending] = useActionState<string | null, FormData>(
    async (_previous, data) => {
      try {
        await onSubmit(data);
        ref.current?.close();
        return null;
      } catch (cause) {
        return errorText(texts, cause instanceof ApiError ? cause.code : "");
      }
    },
    null,
  );

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-dialog rounded-panel bg-background p-5 text-sm text-foreground shadow-xl backdrop:bg-foreground/30 sm:p-6"
    >
      <form
        className="flex flex-col gap-4"
        onKeyDown={(event) => {
          if (event.key === "Enter" && isCommand(event)) {
            event.preventDefault();
            event.currentTarget.requestSubmit();
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => submit(data));
        }}
      >
        <h2 className="text-lg">{title}</h2>
        {children}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <div className="mt-2 flex items-center gap-2">
          <button type="submit" disabled={isPending} className={ACTION_BUTTON}>
            {texts.save}
          </button>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className={TOOL_BUTTON}
          >
            {texts.cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
