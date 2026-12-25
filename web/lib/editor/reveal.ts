/**
 * @see https://codemirror.net/docs/ref/#view.EditorView^focusChangeEffect
 * @see https://codemirror.net/docs/ref/#state.StateField
 */
import {
  type EditorState,
  type Extension,
  type SelectionRange,
  StateEffect,
  StateField,
} from "@codemirror/state";
import { EditorView, ViewPlugin } from "@codemirror/view";

/** Reports that the editor has received or lost the focus. */
const setFocused = StateEffect.define<boolean>();

/** Reports that the user has pressed or released the button of the mouse. */
const setPressed = StateEffect.define<boolean>();

/** Places of the text where the syntax is visible. */
interface Reveal {
  isFocused: boolean;
  isPressed: boolean;
  ranges: readonly SelectionRange[];
}

/**
 * Field with the places where the syntax is visible.
 *
 * - follows the selection while the editor has the focus
 * - keeps the places while the button of the mouse is pressed
 */
export const reveal = StateField.define<Reveal>({
  create: () => ({ isFocused: false, isPressed: false, ranges: [] }),
  update(value, transaction) {
    let { isFocused, isPressed } = value;
    for (const effect of transaction.effects) {
      if (effect.is(setFocused)) {
        isFocused = effect.value;
      } else if (effect.is(setPressed)) {
        isPressed = effect.value;
      }
    }
    const isSame =
      isFocused === value.isFocused && isPressed === value.isPressed;
    if (isSame && !transaction.docChanged && !transaction.selection) {
      return value;
    }
    const ranges = isPressed
      ? value.ranges.map((range) => range.map(transaction.changes))
      : isFocused
        ? transaction.state.selection.ranges
        : [];
    return { isFocused, isPressed, ranges };
  },
});

/** Returns true if the selection touches a part of the text. */
export function isTouched(
  state: EditorState,
  from: number,
  to: number,
): boolean {
  return state
    .field(reveal)
    .ranges.some((range) => range.from <= to && range.to >= from);
}

/** Returns true if the cursor is inside a part of the text or at its start. */
export function hasCursor(
  state: EditorState,
  from: number,
  to: number,
): boolean {
  return state
    .field(reveal)
    .ranges.some(({ head }) => head >= from && head < to);
}

/** Watches the button of the mouse. */
const mouseWatch = ViewPlugin.define(
  (view) => {
    const release = () => {
      if (view.state.field(reveal).isPressed) {
        view.dispatch({ effects: setPressed.of(false) });
      }
    };
    window.addEventListener("mouseup", release);
    window.addEventListener("dragend", release);
    return {
      destroy() {
        window.removeEventListener("mouseup", release);
        window.removeEventListener("dragend", release);
      },
    };
  },
  {
    eventHandlers: {
      mousedown(_event, view) {
        view.dispatch({ effects: setPressed.of(true) });
      },
    },
  },
);

/** Extension that decides where the syntax is visible. */
export const revealSyntax: Extension = [
  reveal,
  EditorView.focusChangeEffect.of((_state, isFocusing) =>
    setFocused.of(isFocusing),
  ),
  mouseWatch,
];
