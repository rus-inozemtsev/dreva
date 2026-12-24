/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */

/** Modifier keys: Command on a Mac and Control on other systems, Control with Option (Alt), Shift, or none. */
export type Modifiers = "command" | "control-option" | "shift" | "none";

/** Key combination. */
interface Combination {
  /** Physical key. */
  code: string;
  /** Name of the key for the user. A combination without a name is not in the list of keys. */
  key?: string;
  modifiers: Modifiers;
}

/** Key combinations of an action. */
export interface Shortcut {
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
  newTable: {
    combinations: [{ code: "KeyT", key: "T", modifiers: "control-option" }],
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
  editFolder: {
    combinations: [{ code: "KeyG", key: "G", modifiers: "control-option" }],
  },
  removeFolder: {
    combinations: [{ code: "KeyD", key: "D", modifiers: "control-option" }],
  },
  filters: {
    combinations: [{ code: "KeyI", key: "I", modifiers: "control-option" }],
  },
  columns: {
    combinations: [{ code: "KeyC", key: "C", modifiers: "control-option" }],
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
  openFolder: {
    combinations: [{ code: "KeyO", key: "O", modifiers: "command" }],
  },
  downloadNote: {
    combinations: [{ code: "KeyE", key: "E", modifiers: "control-option" }],
  },
  exportAll: {
    combinations: [{ code: "KeyA", key: "A", modifiers: "control-option" }],
  },
  sync: {
    combinations: [{ code: "KeyS", key: "S", modifiers: "control-option" }],
  },
  settings: {
    combinations: [{ code: "Comma", key: ",", modifiers: "control-option" }],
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

/** Signs of the modifier keys. A key with Shift is named by its character. */
const SIGNS: Record<Modifiers, string> = {
  command: "⌘",
  "control-option": "⌃⌥",
  shift: "",
  none: "",
};

/** Returns the key combinations of an action with the signs of macOS. */
export function listKeys(name: ShortcutName): string[] {
  const { combinations }: Shortcut = SHORTCUTS[name];
  return combinations.flatMap(({ key, modifiers }) =>
    key ? [`${SIGNS[modifiers]}${key}`] : [],
  );
}
