/**
 * @see https://codemirror.net/docs/ref/#view.WidgetType
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static
 */
import { type EditorView, WidgetType } from "@codemirror/view";
import { noteContext } from "@/lib/editor/note-context";
import type { LinkSource } from "@/lib/note-links";

/** Box of a task. */
const TASK_BOX = /\[([ xX])\]/;

/** Returns true if two links are the same. */
function isSameSource(a: LinkSource, b: LinkSource): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Bullet or number of a list item. */
export class MarkerWidget extends WidgetType {
  constructor(readonly text: string) {
    super();
  }

  override eq(other: MarkerWidget): boolean {
    return other.text === this.text;
  }

  override toDOM(): HTMLElement {
    const marker = document.createElement("span");
    marker.className = "cm-list-marker";
    marker.textContent = this.text;
    return marker;
  }

  override ignoreEvent(): boolean {
    return false;
  }
}

/** Checkbox of a task that changes the text of the note. */
export class TaskWidget extends WidgetType {
  constructor(
    readonly isDone: boolean,
    readonly label: string,
  ) {
    super();
  }

  override eq(other: TaskWidget): boolean {
    return other.isDone === this.isDone && other.label === this.label;
  }

  override toDOM(view: EditorView): HTMLElement {
    const marker = document.createElement("span");
    marker.className = "cm-list-marker cm-task-marker";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "ui-checkbox";
    box.checked = this.isDone;
    box.tabIndex = -1;
    box.ariaLabel = this.label;
    box.addEventListener("mousedown", (event) => event.preventDefault());
    box.addEventListener("click", (event) => {
      event.preventDefault();
      const line = view.state.doc.lineAt(view.posAtDOM(marker));
      const match = TASK_BOX.exec(line.text);
      if (match) {
        const from = line.from + match.index + 1;
        view.dispatch({
          changes: { from, to: from + 1, insert: match[1] === " " ? "x" : " " },
          userEvent: "input.task",
        });
      }
    });
    marker.append(box);
    return marker;
  }

  override ignoreEvent(): boolean {
    return true;
  }
}

/** Line between two parts of a note. */
export class RuleWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }

  override toDOM(): HTMLElement {
    const rule = document.createElement("span");
    rule.className = "cm-rule";
    return rule;
  }

  override ignoreEvent(): boolean {
    return false;
  }
}

/** Addresses of the shown pictures that the page must release. */
const loadedPictures = new WeakMap<HTMLElement, Promise<string | null>>();

/** Picture in place of its address. Without a file it shows the text. */
export class PictureWidget extends WidgetType {
  constructor(
    readonly source: LinkSource,
    readonly alt: string,
  ) {
    super();
  }

  override eq(other: PictureWidget): boolean {
    return other.alt === this.alt && isSameSource(other.source, this.source);
  }

  override toDOM(view: EditorView): HTMLElement {
    const box = document.createElement("span");
    box.className = "cm-picture";
    box.textContent = this.alt;
    const loading =
      view.state.facet(noteContext)?.loadPicture(this.source) ??
      Promise.resolve(null);
    loadedPictures.set(box, loading);
    loading.then(
      (address) => {
        if (address === null) {
          return;
        }
        const picture = document.createElement("img");
        picture.alt = this.alt;
        picture.addEventListener("load", () => view.requestMeasure());
        picture.src = address;
        box.replaceChildren(picture);
      },
      () => undefined,
    );
    return box;
  }

  override destroy(box: HTMLElement): void {
    loadedPictures.get(box)?.then(
      (address) => {
        if (address?.startsWith("blob:")) {
          URL.revokeObjectURL(address);
        }
      },
      () => undefined,
    );
  }

  override ignoreEvent(): boolean {
    return false;
  }
}
