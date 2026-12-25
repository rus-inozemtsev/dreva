/**
 * @see https://lezer.codemirror.net/docs/ref/#highlight.highlightCode
 */
import { classHighlighter, highlightCode } from "@lezer/highlight";
import { findCodeLanguage } from "@/lib/editor/code-languages";

/** Part of a code with one style. */
interface Token {
  from: number;
  text: string;
  /** Class of the style. */
  style: string;
}

/** Divides a code into parts with styles. A code in an unknown language is one part. */
export function highlight(code: string, name: string): Token[] {
  const language = findCodeLanguage(name);
  if (!language) {
    return [{ from: 0, text: code, style: "" }];
  }
  const tokens: Token[] = [];
  let from = 0;
  const add = (text: string, style: string) => {
    tokens.push({ from, text, style });
    from += text.length;
  };
  highlightCode(code, language.parser.parse(code), classHighlighter, add, () =>
    add("\n", ""),
  );
  return tokens;
}
