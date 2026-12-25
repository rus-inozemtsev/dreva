/**
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/menu/
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/focusout_event
 */
import type { EditorView } from "@codemirror/view";
import { noteContext, type TableActions } from "@/lib/editor/note-context";

/** Distance between the menu and the edge of the window, in pixels. */
const MARGIN = 8;

/** Action of the menu. */
interface TableAction {
  run: () => void;
  /** Moves the focus to a cell after the action. Returns false if there is no such cell. */
  focus: () => boolean;
}

/** Moves the focus between the items of a menu. */
function moveFocus(menu: HTMLElement, key: string): boolean {
  const items = [...menu.querySelectorAll("button")];
  const current = items.findIndex((item) => item === document.activeElement);
  const next = {
    ArrowDown: (current + 1) % items.length,
    ArrowUp: (Math.max(current, 0) + items.length - 1) % items.length,
    Home: 0,
    End: items.length - 1,
  }[key];
  if (next === undefined) {
    return false;
  }
  items[next]?.focus();
  return true;
}

/**
 * Opens the menu with the actions of a table.
 *
 * - shows only the available actions
 * - closes after an action, on Escape and when the focus leaves the menu
 */
export function openTableMenu(
  view: EditorView,
  source: HTMLElement,
  point: { x: number; y: number },
  actions: Record<keyof TableActions, TableAction | false>,
): void {
  const names = view.state.facet(noteContext)?.tableActions;
  if (!names) {
    return;
  }
  const menu = document.createElement("div");
  let isOpen = true;
  const close = () => {
    if (isOpen) {
      isOpen = false;
      menu.remove();
    }
  };
  menu.className = "ui-menu fixed z-50";
  menu.role = "menu";
  for (const name of Object.keys(actions) as (keyof TableActions)[]) {
    const action = actions[name];
    if (!action) {
      continue;
    }
    const item = document.createElement("button");
    item.type = "button";
    item.role = "menuitem";
    item.className = "ui-menu-item";
    item.textContent = names[name];
    item.addEventListener("click", () => {
      action.run();
      if (!action.focus()) {
        view.focus();
      }
      close();
    });
    menu.append(item);
  }
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Tab") {
      source.focus();
      close();
    } else if (!moveFocus(menu, event.key)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  });
  menu.addEventListener("focusout", ({ relatedTarget }) => {
    if (!(relatedTarget instanceof Node && menu.contains(relatedTarget))) {
      close();
    }
  });
  document.body.append(menu);
  const { width, height } = menu.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const x = Math.min(point.x, clientWidth - width - MARGIN);
  const y = Math.min(point.y, clientHeight - height - MARGIN);
  menu.style.left = `${Math.max(x, MARGIN)}px`;
  menu.style.top = `${Math.max(y, MARGIN)}px`;
  menu.querySelector("button")?.focus();
}
