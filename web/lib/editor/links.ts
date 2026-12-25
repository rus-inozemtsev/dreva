/**
 * @see https://codemirror.net/docs/ref/#view.KeyBinding
 */
import { syntaxTree } from "@codemirror/language";
import type { EditorState } from "@codemirror/state";
import type { EditorView, KeyBinding } from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import { readLink } from "@/lib/editor/inline";
import { noteContext } from "@/lib/editor/note-context";
import type { LinkSource } from "@/lib/note-links";

/** Attribute with the place to which a shown link leads. */
const LINK_ATTRIBUTE = "data-link";

/** Returns the attribute of a shown link. */
export function linkAttributes(source: LinkSource): Record<string, string> {
  return { [LINK_ATTRIBUTE]: JSON.stringify(source) };
}

/** Returns the class of a shown link between files. */
export function wikiLinkClass(state: EditorState, source: LinkSource): string {
  const isMissing = state.facet(noteContext)?.isMissing(source) ?? false;
  return `cm-atomic-wiki-link${isMissing ? " cm-atomic-wiki-link-missing" : ""}`;
}

/** Returns the place to which the link around an element leads. */
export function linkOf(target: EventTarget | Node | null): LinkSource | null {
  const element = target instanceof Element ? target : null;
  const value = element
    ?.closest(`[${LINK_ATTRIBUTE}]`)
    ?.getAttribute(LINK_ATTRIBUTE);
  return value ? (JSON.parse(value) as LinkSource) : null;
}

/** Returns true if the user has pressed only the main button of the mouse. */
export function isPlain(event: MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.shiftKey &&
    !event.altKey &&
    !event.metaKey &&
    !event.ctrlKey
  );
}

/** Opens a link of the note. */
export function openLink(view: EditorView, source: LinkSource): void {
  view.state.facet(noteContext)?.openLink(source);
}

/** Finds the link at the cursor. */
function linkAtCursor(state: EditorState): LinkSource | null {
  const { head } = state.selection.main;
  const slice = (from: number, to: number) => state.sliceDoc(from, to);
  for (const side of [-1, 1] as const) {
    let node: SyntaxNode | null = syntaxTree(state).resolveInner(head, side);
    let found: LinkSource | null = null;
    for (; node; node = node.parent) {
      found = readLink(slice, node)?.source ?? found;
    }
    if (found) {
      return found;
    }
  }
  return null;
}

/** Key that opens the link at the cursor. */
export const openLinkKey: KeyBinding = {
  key: "Alt-Enter",
  run(view) {
    const source = linkAtCursor(view.state);
    if (source) {
      openLink(view, source);
    }
    return source !== null;
  },
};
