/**
 * @see https://bun.sh/docs/test/writing
 */
import { expect, test } from "bun:test";
import type { Filter, Literal, Operator, Property } from "@/lib/expressions";
import {
  listKnownProperties,
  queryNotes,
  readNoteData,
} from "@/lib/vault/note-index";

const NOTES = [
  [
    "a/Лён.md",
    "---\nRating: 9\ntags: [Проза, x/y]\nstart: 2026-01-10\ndone: true\n---\ntext #inline `#code`\n",
  ],
  [
    "a/b/Мак.md",
    '\ufeff---\r\nrating: 10\r\ntags:\r\n  - проза\r\nstart: 2026-02-01T10:00\r\nдоўгая назва: "слова #1"\r\n---\r\n',
  ],
  ["Поле.md", '---\nrating: "9"\nempty:\n---\n#x #12\n'],
  ["Broken.md", "---\na: [\n---\n"],
  ["Plain.md", "no properties\n---\nrating: 1\n---\n"],
].map(([path, text]) => ({
  file: { path, modified: Date.now(), created: Date.now(), size: 1 },
  data: readNoteData(path, text),
}));

const ALL: Filter = { type: "and", filters: [] };
const note = (name: string): Property => ({ scope: "note", name });
const compare = (name: string, operator: Operator, value: Literal): Filter => ({
  type: "compare",
  property: note(name),
  operator,
  value,
});
const find = (filter: Filter, sort: { isDescending: boolean }[] = []) =>
  queryNotes(NOTES, {
    filter,
    sort: sort.map((key) => ({ property: note("rating"), ...key })),
    columns: [],
    limit: 10,
  }).rows.map(({ path }) => path);

test("filters by values of the same kind", () => {
  expect(find(ALL)).toHaveLength(5);
  const nine: Literal = { type: "number", value: 9 };
  expect(find(compare("rating", "greater", nine))).toEqual(["a/b/Мак.md"]);
  expect(find(compare("rating", "equal", nine))).toEqual(["a/Лён.md"]);
  const text = compare("RATING", "equal", { type: "text", value: "9" });
  expect(find(text)).toEqual(["Поле.md"]);
  const done = compare("done", "equal", { type: "boolean", value: true });
  expect(find(done)).toEqual(["a/Лён.md"]);
  expect(find({ type: "not", filter: done })).toHaveLength(4);
  const date = compare("start", "greater", {
    type: "date",
    value: "2026-02-01",
  });
  expect(find(date)).toEqual(["a/b/Мак.md"]);
  expect(
    find({
      type: "compare",
      property: { scope: "file", name: "mtime" },
      operator: "greater",
      value: { type: "date", value: "2020-01-01T00:00:00" },
    }),
  ).toHaveLength(5);
});

test("finds tags, folders and parts of texts", () => {
  const tag = (name: string) => find({ type: "hasTag", tag: name });
  expect(tag("#проза")).toEqual(["a/Лён.md", "a/b/Мак.md"]);
  expect(tag("x")).toEqual(["a/Лён.md", "Поле.md"]);
  expect(tag("inline")).toEqual(["a/Лён.md"]);
  expect(tag("code")).toEqual([]);
  expect(tag("12")).toEqual([]);
  expect(find({ type: "inFolder", folder: "a" })).toHaveLength(2);
  const contains = (
    name: string,
    value: string,
    place: "anywhere" | "start" | "end",
  ) =>
    find({
      type: "contains",
      property: note(name),
      place,
      value: { type: "text", value },
    });
  expect(contains("доўгая назва", "#1", "end")).toHaveLength(1);
  expect(contains("доўгая назва", "сло", "start")).toHaveLength(1);
  expect(contains("tags", "x", "anywhere")).toHaveLength(0);
  expect(contains("tags", "проза", "anywhere")).toEqual(["a/b/Мак.md"]);
  expect(find({ type: "isEmpty", property: note("empty") })).toHaveLength(5);
  expect(find({ type: "hasProperty", name: "empty" })).toEqual(["Поле.md"]);
});

test("sorts and returns values", () => {
  expect(find(ALL, [{ isDescending: false }]).slice(0, 3)).toEqual([
    "a/Лён.md",
    "a/b/Мак.md",
    "Поле.md",
  ]);
  expect(find(ALL, [{ isDescending: true }]).slice(0, 3)).toEqual([
    "Поле.md",
    "a/b/Мак.md",
    "a/Лён.md",
  ]);
  const { rows, total } = queryNotes(NOTES, {
    filter: { type: "hasTag", tag: "inline" },
    sort: [],
    columns: [
      note("rating"),
      note("missing"),
      { scope: "file", name: "tags" },
      { scope: "file", name: "folder" },
    ],
    limit: 1,
  });
  expect(total).toBe(1);
  expect(rows[0].values).toEqual([9, null, ["inline", "x/y", "проза"], "a"]);
  const rating = listKnownProperties(NOTES).find(
    ({ name }) => name.toLowerCase() === "rating",
  );
  expect(rating).toMatchObject({ kind: "number", isList: false });
});
