/**
 * @see https://github.com/lezer-parser/markdown#user-content-markdownconfig
 * @see https://codemirror.net/docs/ref/#lang-markdown.markdown
 * @see https://codemirror.net/docs/ref/#lang-yaml.yamlFrontmatter
 * @see https://codemirror.net/docs/ref/#state.EditorState^transactionExtender
 */
import { highlightMarkdown } from "@atomic-editor/editor";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { yamlFrontmatter } from "@codemirror/lang-yaml";
import {
  Compartment,
  EditorState,
  type Extension,
  type Text,
} from "@codemirror/state";
import type { MarkdownConfig } from "@lezer/markdown";
import { findCodeLanguage } from "@/lib/editor/code-languages";
import { WIKI_LINK } from "@/lib/markdown";

/** Link or embedded file at the start of a text. */
const LINK_AT_START = new RegExp(`^${WIKI_LINK.source}`);

/** Characters with which a link between files starts. */
const [MARK, BRACKET] = [33, 91];

/** Markdown syntax of the links between files. */
const wikiLinkSyntax: MarkdownConfig = {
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
  extensions: [highlightMarkdown, wikiLinkSyntax],
  codeLanguages: findCodeLanguage,
});

/** Markdown with properties at the start of the text. */
const markdownWithProperties = yamlFrontmatter({ content: noteMarkdown });

/** Line before and after the properties. */
const PROPERTIES_BORDER = /^---[ \t]*\r?$/;

/** Returns the number of the last line of the properties, or zero for a text without them. */
export function measureProperties(text: Text): number {
  if (!PROPERTIES_BORDER.test(text.line(1).text)) {
    return 0;
  }
  let number = 0;
  for (const line of text.iterLines()) {
    number += 1;
    if (number > 1 && PROPERTIES_BORDER.test(line)) {
      return number;
    }
  }
  return 0;
}

/** Place of the language in the settings of the editor. */
const language = new Compartment();

/** Returns the language of a text. */
const languageOf = (text: Text) =>
  measureProperties(text) > 0 ? markdownWithProperties : noteMarkdown;

/** Extension with the language of a note. It changes together with the properties of the note. */
export function noteLanguage(text: string): Extension {
  return [
    language.of(languageOf(EditorState.create({ doc: text }).doc)),
    EditorState.transactionExtender.of(({ docChanged, startState, newDoc }) => {
      const next = languageOf(newDoc);
      return docChanged && next !== language.get(startState)
        ? { effects: language.reconfigure(next) }
        : null;
    }),
  ];
}
