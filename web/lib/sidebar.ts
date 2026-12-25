/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/getClientRects
 */
import { SEARCH_FIELD, SIDEBAR_BUTTON } from "@/lib/element-ids";
import { SIDEBAR_KEY } from "@/lib/sidebar-script";
import { createStore } from "@/lib/store";

/** True if the side panel shows only its buttons. */
export const isSidebarCompact = createStore(false);

/** Applies a form of the side panel to the document. */
function applySidebar(isCompact: boolean): void {
  isSidebarCompact.set(isCompact);
  if (isCompact) {
    document.documentElement.dataset.sidebar = "compact";
  } else {
    delete document.documentElement.dataset.sidebar;
  }
}

/** Applies the stored form of the side panel, or the wide one without access to the storage. */
export function restoreSidebar(): void {
  try {
    applySidebar(localStorage.getItem(SIDEBAR_KEY) !== null);
  } catch {
    applySidebar(false);
  }
}

/** Applies a form of the side panel and stores it if the page has access to the storage. */
function setSidebarCompact(isCompact: boolean): void {
  applySidebar(isCompact);
  try {
    if (isCompact) {
      localStorage.setItem(SIDEBAR_KEY, "true");
    } else {
      localStorage.removeItem(SIDEBAR_KEY);
    }
  } catch {
    // The form stays until the page is closed.
  }
}

/** Returns true if an element takes space on the page. */
function isShown(element: Element | null): boolean {
  return element !== null && element.getClientRects().length > 0;
}

/**
 * Makes the side panel narrow or wide.
 *
 * - returns false if the page does not show the button of the panel
 * - switches the form and stores it
 * - moves the focus to the button if the focused element is hidden
 */
export function toggleSidebar(): boolean {
  const button = document.getElementById(SIDEBAR_BUTTON);
  if (!isShown(button)) {
    return false;
  }
  setSidebarCompact(!isSidebarCompact.get());
  if (!isShown(document.activeElement)) {
    button?.focus();
  }
  return true;
}

/** Makes the side panel wide, moves the focus to the search and selects its text. */
export function focusSearch(): void {
  if (
    isSidebarCompact.get() &&
    isShown(document.getElementById(SIDEBAR_BUTTON))
  ) {
    setSidebarCompact(false);
  }
  setTimeout(() => {
    const field = document.getElementById(SEARCH_FIELD) as HTMLInputElement;
    field.focus();
    field.select();
  });
}
