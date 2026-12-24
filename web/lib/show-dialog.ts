/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/hidePopover
 */

/**
 * Opens a modal window over the page.
 *
 * - closes the open menu, which returns the focus to its button
 * - opens the window, which returns the focus to the same place when it closes
 */
export function showDialog(dialog: HTMLDialogElement): void {
  document.querySelector<HTMLElement>(":popover-open")?.hidePopover();
  dialog.showModal();
}
