/**
 * @see https://bun.sh/docs/test/writing
 */
import { expect, test } from "bun:test";
import { findLinks, LinkIndex, updateLinks } from "@/lib/vault/links";

const targets = (text: string) => findLinks(text).map(({ target }) => target);

test("finds links outside code", () => {
  const text =
    "[[Лён]] and [[ Мак |red]] [[A#B|c]]\n`[[no]]` ``a ` [[no]]`` [[yes]]\n```md\n[[no]]\n```\n[[]] [[a\nb]] [[end]]";
  expect(targets(text)).toEqual(["Лён", "Мак", "A", "yes", "end"]);
  expect(targets("[[[x]] ` [[y]]")).toEqual(["x", "y"]);
  expect(targets("```\r\n[[no]]\r\n```\r\n[[yes]]\r\n")).toEqual(["yes"]);
});

test("resolves names and paths", () => {
  const index = new LinkIndex([
    "b/Note.md",
    "Note.md",
    "a/b/Other.md",
    "Йод.md",
  ]);
  expect(index.resolve("note")).toBe("Note.md");
  expect(index.resolve("b/note.md")).toBe("b/Note.md");
  expect(index.resolve("b/Other")).toBe("a/b/Other.md");
  expect(index.resolve("И\u0306од")).toBe("Йод.md");
  expect(index.resolve("c/Note")).toBeUndefined();
  expect(index.resolve("missing")).toBeUndefined();
});

test("updates only links to moved notes", () => {
  const index = new LinkIndex(["Old.md", "a/Deep.md"]);
  const moved = new Map([
    ["Old.md", "New.md"],
    ["a/Deep.md", "b/Deep.md"],
  ]);
  expect(
    updateLinks(
      "[[old#H|t]] `[[Old]]` [[a/Deep]] [[Deep]] [[x]]\r\n",
      index,
      moved,
    ),
  ).toBe("[[New#H|t]] `[[Old]]` [[b/Deep]] [[Deep]] [[x]]\r\n");
  expect(updateLinks("[[Deep]] [[x]]", index, moved)).toBeNull();
});
