/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/hidePopover
 */
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";

/** Properties of the dialog. */
interface DialogProps {
  title: string;
  isWide?: boolean;
  /** True if the title receives the focus when the dialog opens. */
  focusesTitle?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Moves the focus between the buttons of a dialog with the arrow keys. */
function moveBetweenButtons(event: KeyboardEvent<HTMLElement>): void {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  const buttons = [...event.currentTarget.querySelectorAll("button")];
  const current = buttons.indexOf(event.target as HTMLButtonElement);
  if (step && current !== -1) {
    event.preventDefault();
    buttons[(current + step + buttons.length) % buttons.length]?.focus();
  }
}

/**
 * Modal dialog that closes with Escape.
 *
 * - closes the open menu, which returns the focus to its button
 * - gives the focus to the first control or to the one marked with data-focused
 */
export function Dialog({
  title,
  isWide,
  focusesTitle,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    document.querySelector<HTMLElement>(":popover-open")?.hidePopover();
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("[data-focused=true]")?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={moveBetweenButtons}
      className={`ui-dialog ${isWide ? "ui-dialog-wide" : ""}`}
    >
      <h2
        tabIndex={focusesTitle ? -1 : undefined}
        className="ui-dialog-title outline-none"
      >
        {title}
      </h2>
      {children}
    </dialog>
  );
}
