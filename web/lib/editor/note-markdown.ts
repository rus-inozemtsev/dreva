/**
 * @see https://github.com/lezer-parser/markdown#user-content-markdownconfig
 * @see https://codemirror.net/docs/ref/#lang-markdown.markdown
 */
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import type { MarkdownConfig } from "@lezer/markdown";
import { findCodeLanguage } from "@/lib/editor/code-languages";
import { WIKI_LINK } from "@/lib/markdown";

/** Link or embedded file at the start of a text. */
const LINK_AT_START = new RegExp(`^${WIKI_LINK.source}`);

/** Characters with which a link between files starts. */
const [MARK, BRACKET] = [33, 91];

/** Markdown syntax of the links between files. */
const wikiLinks: MarkdownConfig = {
  defineNodes: ["WikiLink"],
  parseInline: [
    {
      name: "WikiLink",
      before: "Link",
      parse(context, next, position) {
        if (next !== MARK && next !== BRACKET) {
          return -1;
        }
        const match = LINK_AT_START.exec(context.slice(position, context.end));
        return match
          ? context.addElement(
              context.elt("WikiLink", position, position + match[0].length),
            )
          : -1;
      },
    },
  ],
};

/** Markdown of the notes with links between files and highlighted code. */
export const noteMarkdown = markdown({
  base: markdownLanguage,
  extensions: wikiLinks,
  codeLanguages: findCodeLanguage,
});
