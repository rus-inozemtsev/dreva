/**
 * @see https://codemirror.net/examples/decoration/
 * @see https://codemirror.net/docs/ref/#view.ViewPlugin
 */
import { syntaxTree } from "@codemirror/language";
import type { Extension, Range } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { readLink, type Span } from "@/lib/editor/inline";
import {
  isPlain,
  linkAttributes,
  linkOf,
  openLink,
  wikiLinkClass,
} from "@/lib/editor/links";

/** Selector of a shown link between files. */
const WIKI_LINK_ELEMENT = ".cm-atomic-wiki-link";

/** Hides a part of the text. */
const HIDDEN = Decoration.replace({});

/** Returns true if the selection of the focused editor touches a part of the text. */
function isTouched({ hasFocus, state }: EditorView, span: Span): boolean {
  return (
    hasFocus &&
    !state.readOnly &&
    state.selection.ranges.some(
      ({ from, to }) => from <= span.to && to >= span.from,
    )
  );
}

/**
 * Formats the visible links between files.
 *
 * - shows the text of a link without its brackets until the cursor is in the link
 * - hides an embedded picture until the cursor is on its line
 */
function decorate(view: EditorView): DecorationSet {
  const { state } = view;
  const ranges: Range<Decoration>[] = [];
  const hide = (from: number, to: number) => {
    if (from < to) {
      ranges.push(HIDDEN.range(from, to));
    }
  };
  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from,
      to,
      enter(node) {
        if (node.name === "Table") {
          return false;
        }
        if (node.name !== "WikiLink") {
          return true;
        }
        const link = readLink(
          (start, end) => state.sliceDoc(start, end),
          node.node,
        );
        if (link?.isPicture) {
          if (!isTouched(view, state.doc.lineAt(node.from))) {
            hide(node.from, node.to);
          }
        } else if (link) {
          const { source, label } = link;
          const isOpen = isTouched(view, node);
          ranges.push(
            Decoration.mark({
              class: wikiLinkClass(state, source),
              attributes: linkAttributes(source),
            }).range(label.from, label.to),
          );
          if (!isOpen) {
            hide(node.from, label.from);
            hide(label.to, node.to);
          }
        }
        return false;
      },
    });
  }
  return Decoration.set(ranges, true);
}

/** Plugin that formats the links and keeps their form while the button of the mouse is pressed. */
class WikiLinks {
  decorations: DecorationSet;
  #view: EditorView;
  #isPressed = false;

  constructor(view: EditorView) {
    this.#view = view;
    this.decorations = decorate(view);
    view.dom.addEventListener("pointerdown", this.#press, true);
    for (const name of ["pointerup", "pointercancel", "blur"]) {
      window.addEventListener(name, this.#release);
    }
  }

  update(update: ViewUpdate): void {
    const isParsed = syntaxTree(update.state) !== syntaxTree(update.startState);
    if (this.#isPressed && !update.docChanged && !update.viewportChanged) {
      return;
    }
    if (
      isParsed ||
      update.docChanged ||
      update.viewportChanged ||
      update.selectionSet ||
      update.focusChanged ||
      update.transactions.length > 0
    ) {
      this.decorations = decorate(update.view);
    }
  }

  destroy(): void {
    this.#view.dom.removeEventListener("pointerdown", this.#press, true);
    for (const name of ["pointerup", "pointercancel", "blur"]) {
      window.removeEventListener(name, this.#release);
    }
  }

  #press = (event: PointerEvent) => {
    this.#isPressed = event.button === 0;
  };

  #release = () => {
    if (this.#isPressed) {
      this.#isPressed = false;
      this.#view.dispatch({});
    }
  };
}

/** Returns the link between files under a point of the page. */
function pressedLink(event: MouseEvent) {
  const element = event.target instanceof Element ? event.target : null;
  return isPlain(event)
    ? linkOf(element?.closest(WIKI_LINK_ELEMENT) ?? null)
    : null;
}

/** Extension that formats the links between files and opens them with a click. */
export const wikiLinks: Extension = [
  ViewPlugin.fromClass(WikiLinks, {
    decorations: (plugin) => plugin.decorations,
  }),
  EditorView.domEventHandlers({
    mousedown: (event) => pressedLink(event) !== null,
    click(event, view) {
      const source = pressedLink(event);
      if (source) {
        event.preventDefault();
        openLink(view, source);
      }
      return source !== null;
    },
  }),
];
