/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/caretPositionFromPoint
 * @see https://codemirror.net/docs/ref/#view.EditorView.coordsAtPos
 */
import { EditorView } from "@codemirror/view";

/** Place in a text that the user has clicked. */
export interface TextPoint {
  offset: number;
  /** Distance from the top of the window. */
  top: number;
}

/** Elements that have their own action on a click. */
const ACTIVE = "a, button, input, img";

/** Returns the text node and the character under a point of the window. */
function findCaret(
  x: number,
  y: number,
): { node: Node; offset: number } | null {
  const position = document.caretPositionFromPoint?.(x, y);
  if (position) {
    return { node: position.offsetNode, offset: position.offset };
  }
  const range = document.caretRangeFromPoint?.(x, y);
  return range && { node: range.startContainer, offset: range.startOffset };
}

/** Returns the number of characters in an element before a place in it. */
function countBefore(element: Element, node: Node, offset: number): number {
  const range = document.createRange();
  range.setStart(element, 0);
  range.setEnd(node, offset);
  return range.toString().length;
}

/**
 * Finds the place of a shown text in the source.
 *
 * - looks for the text between the given places of the source
 * - returns the start of the search if the source has no such text
 */
export function locate(
  source: string,
  { text, offset }: { text: string; offset: number },
  from: number,
  to: number,
): number {
  const index = source.slice(from, to).indexOf(text);
  return index === -1 ? from : from + index + offset;
}

/**
 * Finds the place in the source that the user has clicked in the rendered text.
 *
 * - returns null for a link, a selection and a button of the mouse other than the main one
 * - takes the end of the text for a click under it
 */
export function findTextPoint(
  event: MouseEvent,
  source: string,
  start: number,
): TextPoint | null {
  const { target, currentTarget, clientX, clientY } = event;
  const isSelecting = getSelection()?.isCollapsed === false;
  if (
    !(target instanceof Element) ||
    event.button !== 0 ||
    isSelecting ||
    target.closest(ACTIVE)
  ) {
    return null;
  }
  const top = clientY;
  const caret =
    target === currentTarget || !target.closest("[data-from]")
      ? null
      : findCaret(clientX, clientY);
  const parent =
    caret &&
    (caret.node instanceof Element ? caret.node : caret.node.parentElement);
  const element = parent?.closest<HTMLElement>("[data-from]");
  if (!caret || !element) {
    return { offset: source.trimEnd().length, top };
  }
  const from = start + Number(element.dataset.from);
  const to = start + Number(element.dataset.to);
  const block = parent?.closest("pre");
  const shown = block
    ? {
        text: block.textContent.replace(/\n$/, ""),
        offset: countBefore(block, caret.node, caret.offset),
      }
    : {
        text: caret.node.textContent?.trim() ?? "",
        offset: Math.max(
          0,
          caret.offset - (caret.node.textContent?.search(/\S/) ?? 0),
        ),
      };
  return { offset: locate(source, shown, from, to), top };
}

/** Returns the closest element around the editor that scrolls. */
function findScroller(view: EditorView): Element | null {
  let element = view.dom.parentElement;
  while (element && element.scrollHeight <= element.clientHeight) {
    element = element.parentElement;
  }
  return element;
}

/** Puts the cursor at a place of the text and scrolls the text so that this place stays where it was. */
export function keepInPlace(
  view: EditorView,
  { offset, top }: TextPoint,
): void {
  const position = Math.min(offset, view.state.doc.length);
  view.dispatch({
    selection: { anchor: position },
    effects: EditorView.scrollIntoView(position, { y: "center" }),
  });
  view.requestMeasure({
    read: () => view.coordsAtPos(position),
    write(place) {
      if (place) {
        findScroller(view)?.scrollBy(0, (place.top + place.bottom) / 2 - top);
      }
    },
  });
}
