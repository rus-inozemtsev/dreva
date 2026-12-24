/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState
 */
import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/** Modifier keys: Command on a Mac and Control on other systems, Control with Option (Alt), Shift, or none. */
type Modifiers = "command" | "control-option" | "shift" | "none";

/** Key combination. */
interface Combination {
  /** Physical key. */
  code: string;
  /** Name of the key for the user. A combination without a name is not in the list of keys. */
  key?: string;
  modifiers: Modifiers;
}

/** Key combinations of an action. */
interface Shortcut {
  combinations: Combination[];
  /** Leaves the combinations with Command to the text while the cursor is in a field. */
  isTextCommand?: boolean;
}

/** Key combinations of the notes page. */
export const SHORTCUTS = {
  search: {
    combinations: [
      { code: "KeyK", key: "K", modifiers: "command" },
      { code: "Slash", key: "/", modifiers: "none" },
    ],
  },
  newNote: {
    combinations: [
      { code: "KeyN", key: "N", modifiers: "none" },
      { code: "KeyN", key: "N", modifiers: "control-option" },
    ],
  },
  newFolder: {
    combinations: [
      { code: "KeyF", key: "F", modifiers: "none" },
      { code: "KeyF", key: "F", modifiers: "control-option" },
    ],
  },
  toggleEditing: {
    combinations: [
      { code: "KeyE", key: "E", modifiers: "command" },
      { code: "KeyE", key: "E", modifiers: "none" },
    ],
  },
  rename: {
    combinations: [{ code: "KeyR", key: "R", modifiers: "control-option" }],
  },
  move: {
    combinations: [{ code: "KeyM", key: "M", modifiers: "control-option" }],
  },
  removeSelected: {
    combinations: [
      { code: "Backspace", key: "⌫", modifiers: "command" },
      { code: "Backspace", key: "⌫", modifiers: "none" },
      { code: "Delete", modifiers: "none" },
    ],
    isTextCommand: true,
  },
  remove: {
    combinations: [
      { code: "Backspace", key: "⌫", modifiers: "control-option" },
    ],
  },
  undo: {
    combinations: [{ code: "KeyZ", key: "Z", modifiers: "command" }],
    isTextCommand: true,
  },
  help: {
    combinations: [
      { code: "Slash", key: "?", modifiers: "shift" },
      { code: "Slash", key: "/", modifiers: "command" },
    ],
  },
} as const satisfies Record<string, Shortcut>;

/** Action that has a key combination. */
export type ShortcutName = keyof typeof SHORTCUTS;

/** Action of a key combination. Returns false if there is nothing to do. */
type Action = () => boolean | void;

/** Returns true on Apple devices. */
function isApple(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform);
}

/** Returns true if Command on a Mac or Control on another system is pressed alone. */
export function isCommand(event: {
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  const { altKey, ctrlKey, metaKey } = event;
  return !altKey && (isApple() ? metaKey && !ctrlKey : ctrlKey && !metaKey);
}

/** Returns true if an element takes typed text. */
function isField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, select, textarea"))
  );
}

/** Writes keys with the names of the system of the visitor. */
export function describeKeys(keys: string): string {
  if (isApple()) {
    return keys;
  }
  return keys
    .replace("⌃⌥", "Ctrl+Alt+")
    .replace("⌘", "Ctrl+")
    .replace("⌫", "Backspace")
    .replace("↩", "Enter");
}

/** Signs of the modifier keys. A key with Shift is named by its character. */
const SIGNS: Record<Modifiers, string> = {
  command: "⌘",
  "control-option": "⌃⌥",
  shift: "",
  none: "",
};

/** Returns the texts of the key combinations of an action for the system of the visitor. */
export function describeShortcut(name: ShortcutName): string[] {
  const { combinations }: Shortcut = SHORTCUTS[name];
  return combinations.flatMap(({ key, modifiers }) =>
    key ? [describeKeys(`${SIGNS[modifiers]}${key}`)] : [],
  );
}

/** Subscription to the system of the visitor, which does not change. */
const subscribeToNothing = () => () => undefined;

/** Returns the text of the first key combination in the browser, and an empty text on the server. */
export function useShortcutText(name?: ShortcutName): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => (name ? (describeShortcut(name)[0] ?? "") : ""),
    () => "",
  );
}

/** Checks the modifier keys of an event. A character typed with AltGr has none of them. */
function hasModifiers(event: KeyboardEvent, modifiers: Modifiers): boolean {
  const { ctrlKey, metaKey, altKey, shiftKey } = event;
  if (modifiers === "command") {
    return !shiftKey && isCommand(event);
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
function matches(event: KeyboardEvent, shortcut: Shortcut): boolean {
  const isTyping = isField(event.target);
  return shortcut.combinations.some(({ code, modifiers }) => {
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
 * - does nothing while a dialog is open, a word is being composed or the key is held
 * - keeps a handled event from the editor and the browser
 */
export function useShortcuts(
  actions: Partial<Record<ShortcutName, Action>>,
): void {
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.repeat ||
      event.isComposing ||
      document.querySelector("dialog[open]")
    ) {
      return;
    }
    const names = Object.keys(actions) as ShortcutName[];
    const name = names.find((item) => matches(event, SHORTCUTS[item]));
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
