/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState
 */
import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/** Key combination. */
interface Shortcut {
  /** Physical key. */
  code: string;
  /** Name of the key for the user. */
  key: string;
  /** Command on a Mac and Control on other systems, or Control together with Option (Alt). */
  modifiers: "command" | "control-option";
}

/** Key combinations of the notes page. */
export const SHORTCUTS = {
  search: { code: "KeyK", key: "K", modifiers: "command" },
  newNote: { code: "KeyN", key: "N", modifiers: "control-option" },
  toggleEditing: { code: "KeyE", key: "E", modifiers: "command" },
  rename: { code: "KeyR", key: "R", modifiers: "control-option" },
  move: { code: "KeyM", key: "M", modifiers: "control-option" },
  remove: { code: "Backspace", key: "⌫", modifiers: "control-option" },
  newFolder: { code: "KeyF", key: "F", modifiers: "control-option" },
  help: { code: "Slash", key: "/", modifiers: "command" },
} as const satisfies Record<string, Shortcut>;

/** Action that has a key combination. */
export type ShortcutName = keyof typeof SHORTCUTS;

/** Returns true on Apple devices. */
function isApple(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform);
}

/** Returns the text of a key combination for the system of the visitor. */
export function describeShortcut(name: ShortcutName): string {
  const { key, modifiers } = SHORTCUTS[name];
  if (isApple()) {
    return `${modifiers === "command" ? "⌘" : "⌃⌥"}${key}`;
  }
  return `${modifiers === "command" ? "Ctrl" : "Ctrl+Alt"}+${key}`;
}

/** Subscription to the system of the visitor, which does not change. */
const subscribeToNothing = () => () => undefined;

/** Returns the text of a key combination in the browser, and an empty text on the server. */
export function useShortcutText(name?: ShortcutName): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => (name ? describeShortcut(name) : ""),
    () => "",
  );
}

/** Checks that an event is a key combination. A character typed with AltGr is not one. */
function matches(event: KeyboardEvent, { code, modifiers }: Shortcut): boolean {
  if (event.code !== code || event.shiftKey) {
    return false;
  }
  const { ctrlKey, metaKey, altKey } = event;
  if (modifiers === "command") {
    return !altKey && (isApple() ? metaKey && !ctrlKey : ctrlKey && !metaKey);
  }
  const isCharacter = !isApple() && event.getModifierState("AltGraph");
  return ctrlKey && altKey && !metaKey && !isCharacter;
}

/**
 * Runs actions on their key combinations while the component is on the page.
 *
 * - finds the action of the pressed combination
 * - does nothing while a dialog is open
 * - keeps the event from the editor and the browser
 */
export function useShortcuts(
  actions: Partial<Record<ShortcutName, () => void>>,
): void {
  const press = useEffectEvent((event: KeyboardEvent) => {
    const names = Object.keys(actions) as ShortcutName[];
    const name = names.find((item) => matches(event, SHORTCUTS[item]));
    if (!name || document.querySelector("dialog[open]")) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    actions[name]?.();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => press(event);
    document.addEventListener("keydown", listener, true);
    return () => document.removeEventListener("keydown", listener, true);
  }, []);
}
