/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/checkVisibility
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

/** Applies a form of the side panel and stores it. */
function setSidebarCompact(isCompact: boolean): void {
  applySidebar(isCompact);
  if (isCompact) {
    localStorage.setItem(SIDEBAR_KEY, "true");
  } else {
    localStorage.removeItem(SIDEBAR_KEY);
  }
}

/**
 * Makes the side panel narrow or wide.
 *
 * - switches the form and stores it
 * - moves the focus to the button of the panel if the focused element is hidden
 */
export function toggleSidebar(): void {
  setSidebarCompact(!isSidebarCompact.get());
  if (document.activeElement?.checkVisibility() === false) {
    document.getElementById(SIDEBAR_BUTTON)?.focus();
  }
}

/** Makes the side panel wide, moves the focus to the search and selects its text. */
export function focusSearch(): void {
  if (isSidebarCompact.get()) {
    setSidebarCompact(false);
  }
  setTimeout(() => {
    const field = document.getElementById(SEARCH_FIELD) as HTMLInputElement;
    field.focus();
    field.select();
  });
}
