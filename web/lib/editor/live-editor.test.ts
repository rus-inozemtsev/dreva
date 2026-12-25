import { expect, test } from "bun:test";
import { highlight } from "@/lib/editor/highlight";
import { locate } from "@/lib/editor/text-point";
import { noteMarkdown } from "@/lib/editor/note-markdown";

/** Returns the names of the nodes of a text. */
function listNodes(text: string): string[] {
  const names: string[] = [];
  noteMarkdown.language.parser
    .parse(text)
    .iterate({ enter: ({ name }) => void names.push(name) });
  return names;
}

test("finds links between files outside the code", () => {
  expect(listNodes("see [[Note|name]]")).toContain("WikiLink");
  expect(listNodes("![[a.png]]")).toContain("WikiLink");
  expect(listNodes("`[[Note]]`")).not.toContain("WikiLink");
  expect(listNodes("[[]] and [[a")).not.toContain("WikiLink");
});

test("highlights a code without changing its text", () => {
  const code = "const a = 1;\n\n// end\n";
  const tokens = highlight(code, "ts");
  expect(tokens.map(({ text }) => text).join("")).toBe(code);
  expect(tokens[0]).toEqual({ from: 0, text: "const", style: "tok-keyword" });
  expect(highlight(code, "unknown")).toEqual([
    { from: 0, text: code, style: "" },
  ]);
});

test("finds the place of a shown text in the source", () => {
  const source = "# Title\n\n- **one** two";
  expect(locate(source, { text: "two", offset: 2 }, 9, 22)).toBe(21);
  expect(locate(source, { text: "other", offset: 2 }, 9, 22)).toBe(9);
});
