/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState
 */
import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { describeKeys, isApple, isCommand } from "@/lib/keys";
import {
  listKeys,
  type Modifiers,
  type ShortcutName,
  shortcutOf,
} from "@/lib/shortcuts";

/** Action of a key combination. Returns false if there is nothing to do. */
type Action = () => boolean | void;

/** Actions by the names of their key combinations. */
export type ShortcutActions = Partial<Record<ShortcutName, Action>>;

/** Returns true if an element takes typed text. */
function isField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, select, textarea"))
  );
}

/** Subscription to the system of the visitor, which does not change. */
const subscribeToNothing = () => () => undefined;

/** Returns the text of the first key combination in the browser, and an empty text on the server. */
export function useShortcutText(name?: ShortcutName): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => (name ? describeKeys(listKeys(name)[0] ?? "") : ""),
    () => "",
  );
}

/** Checks the modifier keys of an event. A character typed with AltGr has none of them. */
function hasModifiers(event: KeyboardEvent, modifiers: Modifiers): boolean {
  const { ctrlKey, metaKey, altKey, shiftKey } = event;
  if (modifiers === "command") {
    return !shiftKey && isCommand(event);
  }
  if (modifiers === "shift-command") {
    return shiftKey && isCommand(event);
  }
  if (modifiers === "control-option") {
    const isCharacter = !isApple() && event.getModifierState("AltGraph");
    return ctrlKey && altKey && !metaKey && !shiftKey && !isCharacter;
  }
  return (
    !ctrlKey && !altKey && !metaKey && shiftKey === (modifiers === "shift")
  );
}

/**
 * Checks that an event belongs to an action.
 *
 * - compares the key and the modifiers with each combination
 * - in a field skips the keys that type or change text
 */
function matches(event: KeyboardEvent, name: ShortcutName): boolean {
  const shortcut = shortcutOf(name);
  const isTyping = isField(event.target);
  return !!shortcut?.combinations.some(({ code, modifiers }) => {
    const isText =
      modifiers === "none" ||
      modifiers === "shift" ||
      (modifiers === "command" && shortcut.isTextCommand);
    return (
      event.code === code &&
      hasModifiers(event, modifiers) &&
      !(isTyping && isText)
    );
  });
}

/**
 * Runs actions on their key combinations while the component is on the page.
 *
 * - finds the action of the pressed combination
 * - does nothing while a dialog is open, unless the actions belong to the dialog
 * - does nothing while a word is being composed or the key is held
 * - keeps a handled event from the editor and the browser
 */
export function useShortcuts(
  actions: ShortcutActions,
  { isInDialog = false } = {},
): void {
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.repeat ||
      event.isComposing ||
      (!isInDialog && document.querySelector("dialog[open]"))
    ) {
      return;
    }
    const names = Object.keys(actions) as ShortcutName[];
    const name = names.find((item) => actions[item] && matches(event, item));
    if (name && actions[name]?.() !== false) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => press(event);
    document.addEventListener("keydown", listener, true);
    return () => document.removeEventListener("keydown", listener, true);
  }, []);
}
