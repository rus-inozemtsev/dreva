/**
 * @see https://codemirror.net/docs/ref/#view.EditorView^domEventHandlers
 * @see https://codemirror.net/docs/ref/#view.KeyBinding
 */
import { syntaxTree } from "@codemirror/language";
import type { EditorState, Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import { readLink } from "@/lib/editor/inline";
import { noteContext } from "@/lib/editor/note-context";
import type { LinkSource } from "@/lib/note-links";

/** Attribute with the place to which a shown link leads. */
const LINK_ATTRIBUTE = "data-link";

/** Returns the attributes of a shown link. */
export function linkAttributes(
  state: EditorState,
  source: LinkSource,
): Record<string, string> {
  const isMissing = state.facet(noteContext)?.isMissing(source) ?? false;
  return {
    [LINK_ATTRIBUTE]: JSON.stringify(source),
    class: isMissing ? "cm-note-link cm-missing-link" : "cm-note-link",
  };
}

/** Returns the link under a point of the page. */
function linkOf(event: MouseEvent): LinkSource | null {
  const element =
    event.target instanceof Element
      ? event.target.closest(`[${LINK_ATTRIBUTE}]`)
      : null;
  const value = element?.getAttribute(LINK_ATTRIBUTE);
  return value ? (JSON.parse(value) as LinkSource) : null;
}

/** Returns true if the user has pressed only the main button of the mouse. */
function isPlain(event: MouseEvent): boolean {
  return event.button === 0 && !event.shiftKey && !event.altKey;
}

/** Finds the link at the cursor. */
function linkAtCursor(state: EditorState): LinkSource | null {
  const { head } = state.selection.main;
  for (const side of [-1, 1] as const) {
    let node: SyntaxNode | null = syntaxTree(state).resolveInner(head, side);
    for (; node; node = node.parent) {
      if (node.name === "WikiLink" || node.name === "Link") {
        return readLink(state, node)?.source ?? null;
      }
      if (node.name === "URL") {
        return { address: state.sliceDoc(node.from, node.to) };
      }
    }
  }
  return null;
}

/** Opens links with a click and with the keyboard. */
export const linkOpening: Extension = [
  EditorView.domEventHandlers({
    mousedown: (event) => isPlain(event) && linkOf(event) !== null,
    click(event, view) {
      const source = isPlain(event) ? linkOf(event) : null;
      if (!source) {
        return false;
      }
      event.preventDefault();
      view.state.facet(noteContext)?.openLink(source);
      return true;
    },
  }),
  keymap.of([
    {
      key: "Alt-Enter",
      run({ state }) {
        const source = linkAtCursor(state);
        if (!source) {
          return false;
        }
        state.facet(noteContext)?.openLink(source);
        return true;
      },
    },
  ]),
];
