/**
 * @see https://github.com/syntax-tree/mdast-util-find-and-replace#api
 * @see https://unifiedjs.com/learn/guide/create-a-remark-plugin/
 * @see https://help.obsidian.md/embeds
 */
import type { Root as HtmlRoot, RootContent } from "hast";
import type { Image, Link, Root } from "mdast";
import { findAndReplace } from "mdast-util-find-and-replace";

/** Link or embedded file, with an optional heading and an optional text. */
export const WIKI_LINK =
  /(!?)\[\[([^[\]|#\n]+)(#[^[\]|\n]*)?(?:\|([^[\]\n]*))?\]\]/g;

/** Name of a picture. */
export const PICTURE = /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i;

/** Properties of a note at the start of its text. */
const FRONT_MATTER = /^---[ \t]*\r?\n[\s\S]*?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/;

/** Starts of the addresses that stand for links between files in the rendered text. */
const PREFIXES = { note: "#note=", picture: "#picture=" };

/** Kind of a link between files. */
type LinkKind = keyof typeof PREFIXES;

/** Returns the length of the byte order mark and the properties at the start of a text. */
export function measureFrontMatter(text: string): number {
  const start = text.startsWith("\ufeff") ? 1 : 0;
  return start + (FRONT_MATTER.exec(text.slice(start))?.[0].length ?? 0);
}

/** Remark plugin that turns links between files into Markdown links and pictures. */
export function remarkWikiLinks() {
  return (tree: Root) => {
    findAndReplace(tree, [
      WIKI_LINK,
      (
        _match: string,
        mark: string,
        name: string,
        heading = "",
        text = "",
      ): Link | Image => {
        const target = name.trim();
        const value = text.trim() || `${target}${heading}`;
        if (mark && PICTURE.test(target)) {
          return {
            type: "image",
            url: `${PREFIXES.picture}${encodeURIComponent(target)}`,
            alt: value,
          };
        }
        return {
          type: "link",
          url: `${PREFIXES.note}${encodeURIComponent(target)}`,
          children: [{ type: "text", value }],
        };
      },
    ]);
  };
}

/** Rehype plugin that gives every element its place in the text. */
export function rehypeOffsets() {
  const visit = (node: HtmlRoot | RootContent) => {
    if (node.type === "element" && node.position) {
      node.properties.dataFrom = node.position.start.offset;
      node.properties.dataTo = node.position.end.offset;
    }
    if ("children" in node) {
      node.children.forEach(visit);
    }
  };
  return visit;
}

/** Returns the target of a link between files, or null for another address. */
export function readTarget(
  kind: LinkKind,
  address: string | undefined,
): string | null {
  const prefix = PREFIXES[kind];
  return address?.startsWith(prefix)
    ? decodeURIComponent(address.slice(prefix.length))
    : null;
}
