/**
 * @see https://codemirror.net/examples/decoration/#block-widgets
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static
 */
import { syntaxTree } from "@codemirror/language";
import {
  type EditorState,
  type Extension,
  type Range,
  StateField,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  WidgetType,
} from "@codemirror/view";
import { readLink } from "@/lib/editor/inline";
import { noteContext } from "@/lib/editor/note-context";
import type { LinkSource } from "@/lib/note-links";

/** Picture that the editor has loaded. */
interface LoadedPicture {
  address: string;
  /** Size of the picture. It is zero until the page has read the picture. */
  width: number;
  height: number;
}

/** Loaded pictures of one editor. Their addresses are released together with the editor. */
class PictureStore {
  #view: EditorView;
  #pictures = new Map<string, LoadedPicture>();
  #isDestroyed = false;

  constructor(view: EditorView) {
    this.#view = view;
  }

  /** Returns a picture that has already been loaded. */
  find(source: LinkSource): LoadedPicture | undefined {
    return this.#pictures.get(JSON.stringify(source));
  }

  /** Loads a picture. Returns null if there is no such picture. */
  async load(source: LinkSource): Promise<LoadedPicture | null> {
    const context = this.#view.state.facet(noteContext);
    const address = (await context?.loadPicture(source)) ?? null;
    if (address === null) {
      return null;
    }
    const known = this.find(source);
    if (known || this.#isDestroyed) {
      release(address);
      return known ?? null;
    }
    const picture = { address, width: 0, height: 0 };
    this.#pictures.set(JSON.stringify(source), picture);
    return picture;
  }

  destroy(): void {
    this.#isDestroyed = true;
    for (const { address } of this.#pictures.values()) {
      release(address);
    }
  }
}

/** Releases the address of a picture from the storage. */
function release(address: string): void {
  if (address.startsWith("blob:")) {
    URL.revokeObjectURL(address);
  }
}

/** Plugin with the loaded pictures. */
const pictureStore = ViewPlugin.fromClass(PictureStore);

/**
 * Shows a picture in an element.
 *
 * - shows the text until the picture is loaded and if the picture is unavailable
 * - measures the editor again when the size of the element changes
 * - gives a known picture its size at once
 */
export function showPicture(
  box: HTMLElement,
  view: EditorView,
  source: LinkSource,
  alt: string,
): void {
  const store = view.plugin(pictureStore);
  const show = (picture: LoadedPicture) => {
    const image = document.createElement("img");
    image.alt = alt;
    if (picture.width > 0) {
      image.width = picture.width;
      image.height = picture.height;
    }
    image.addEventListener("load", () => {
      picture.width = image.naturalWidth;
      picture.height = image.naturalHeight;
      view.requestMeasure();
    });
    image.addEventListener("error", () => {
      box.textContent = alt;
      view.requestMeasure();
    });
    image.src = picture.address;
    box.replaceChildren(image);
    view.requestMeasure();
  };
  const known = store?.find(source);
  if (known) {
    show(known);
    return;
  }
  box.textContent = alt;
  store?.load(source).then(
    (picture) => {
      if (picture) {
        show(picture);
      }
    },
    () => undefined,
  );
}

/** Picture under the line with its address. */
class PictureWidget extends WidgetType {
  constructor(
    readonly source: LinkSource,
    readonly alt: string,
  ) {
    super();
  }

  override eq(other: PictureWidget): boolean {
    return (
      other.alt === this.alt &&
      JSON.stringify(other.source) === JSON.stringify(this.source)
    );
  }

  override toDOM(view: EditorView): HTMLElement {
    const box = document.createElement("div");
    box.className = "cm-atomic-image";
    showPicture(box, view, this.source, this.alt);
    box.addEventListener("mousedown", (event) => {
      event.preventDefault();
      if (!view.state.readOnly) {
        view.dispatch({
          selection: { anchor: Math.max(view.posAtDOM(box) - 1, 0) },
        });
        view.focus();
      }
    });
    return box;
  }

  override ignoreEvent(): boolean {
    return true;
  }
}

/** Finds the pictures outside the tables. */
function findPictures(state: EditorState): DecorationSet {
  const ranges: Range<Decoration>[] = [];
  const slice = (from: number, to: number) => state.sliceDoc(from, to);
  syntaxTree(state).iterate({
    enter(node) {
      if (node.name === "Table") {
        return false;
      }
      if (node.name !== "Image" && node.name !== "WikiLink") {
        return true;
      }
      const link = readLink(slice, node.node);
      if (link?.isPicture) {
        const { from, to } = link.label;
        const widget = new PictureWidget(link.source, slice(from, to));
        ranges.push(
          Decoration.widget({ widget, block: true, side: 1 }).range(
            state.doc.lineAt(node.to).to,
          ),
        );
      }
      return false;
    },
  });
  return Decoration.set(ranges, true);
}

/** Field with the shown pictures. */
const pictureField = StateField.define<DecorationSet>({
  create: findPictures,
  update(pictures, { state, startState }) {
    return syntaxTree(state) === syntaxTree(startState)
      ? pictures
      : findPictures(state);
  },
  provide: (field) => EditorView.decorations.from(field),
});

/** Extension that shows the pictures of the note. */
export const pictures: Extension = [pictureStore, pictureField];
