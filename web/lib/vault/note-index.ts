/**
 * @see https://eemeli.org/yaml/#parse-options
 * @see https://obsidian.md/help/properties
 */
import { parse } from "yaml";
import type { SortKey } from "@/lib/base-file";
import type { Filter, Literal, Property } from "@/lib/expressions";
import { fileName, folderOf } from "@/lib/paths";
import type { CellValue, KnownProperty, TableRows } from "@/lib/table-data";
import { maskCode, stripExtension, visitLines } from "@/lib/vault/links";
import type { StoredFile } from "@/lib/vault/storage";
import { fold } from "@/lib/vault/text";

/** Kinds of values in the order in which they are sorted. */
const KINDS = ["empty", "number", "boolean", "text", "date"] as const;

/** Properties block at the start of a text. */
const FRONT = /^\ufeff?---[ \t]*\r?\n((?:[^\n]*\n)*?)---[ \t]*(?:\r?\n|$)/;

/** Date with an optional time. */
const DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?)?$/;

/** Tag with a space or the start of a line before it. */
const TAG = /(?<!\S)#([\p{L}\p{N}_/-]+)/gu;

/** One value of a property. */
interface Item {
  kind: (typeof KINDS)[number];
  /** Number, boolean value or time in seconds. */
  number: number | null;
  text: string | null;
}

/** Property of a note. */
interface NoteProperty {
  label: string;
  isList: boolean;
  items: Item[];
  value: CellValue;
}

/** Properties and tags of a note. */
export interface NoteData {
  /** Name in the form in which names are sorted. */
  sort: string;
  /** Properties by their compared names. */
  properties: Map<string, NoteProperty>;
  /** Sorted tags without the leading sign. */
  tags: string[];
}

/** Note of the index. */
export interface IndexedNote {
  file: StoredFile;
  data: NoteData;
}

/** Request for a table. */
export interface TableQuery {
  filter: Filter;
  sort: SortKey[];
  columns: Property[];
  limit: number;
}

/** Returns the time of a local date in seconds, or null if the date does not exist. */
function parseDate(text: string): number | null {
  const time = text.length === 10 ? `${text}T00:00` : text.replace(" ", "T");
  const seconds = new Date(time).getTime() / 1000;
  return Number.isNaN(seconds) ? null : seconds;
}

/** Converts one value of a property. */
function toItem(value: CellValue): Item {
  if (value === null || value === "") {
    return { kind: "empty", number: null, text: value };
  }
  if (typeof value === "number") {
    return { kind: "number", number: value, text: null };
  }
  if (typeof value === "boolean") {
    return { kind: "boolean", number: Number(value), text: null };
  }
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return DATE.test(text)
    ? { kind: "date", number: parseDate(text), text }
    : { kind: "text", number: null, text };
}

/** Reads the properties of a note. Returns nothing if the block is not valid. */
function readProperties(front: string): Map<string, NoteProperty> {
  const properties = new Map<string, NoteProperty>();
  let values: unknown;
  try {
    values = parse(front, { logLevel: "silent" });
  } catch {
    return properties;
  }
  if (typeof values !== "object" || !values || Array.isArray(values)) {
    return properties;
  }
  for (const [label, raw] of Object.entries(values)) {
    const value = raw as CellValue;
    const isList = Array.isArray(value);
    const list = isList && value.length > 0 ? value : [isList ? null : value];
    const name = fold(label);
    if (!properties.has(name)) {
      properties.set(name, { label, isList, items: list.map(toItem), value });
    }
  }
  return properties;
}

/** Returns the tags of a property. */
function readTags(value: CellValue): string[] {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string");
  }
  return typeof value === "string" ? value.split(/[, ]/) : [];
}

/**
 * Reads the properties and the tags of a note.
 *
 * - divides the text into the properties and the rest
 * - collects the tags of the properties
 * - collects the tags of the text outside code
 */
export function readNoteData(path: string, text: string): NoteData {
  const [block = "", front = ""] = text.match(FRONT) ?? [];
  const properties = readProperties(front);
  const tags = new Set<string>();
  for (const name of ["tags", "tag"]) {
    for (const tag of readTags(properties.get(name)?.value ?? null)) {
      tags.add(fold(tag.trim().replace(/^#+/, "")));
    }
  }
  visitLines(text.slice(block.length), (line) => {
    for (const [, tag = ""] of maskCode(line).matchAll(TAG)) {
      if (/[^\p{N}]/u.test(tag)) {
        tags.add(fold(tag.replace(/\/+$/, "")));
      }
    }
  });
  tags.delete("");
  return {
    sort: fold(stripExtension(fileName(path))),
    properties,
    tags: [...tags].sort(),
  };
}

/** Returns the value of a property of a file. */
function fileValue({ file, data }: IndexedNote, name: string): CellValue {
  const own = fileName(file.path);
  const basename = stripExtension(own);
  switch (name) {
    case "name":
      return own;
    case "basename":
      return basename;
    case "path":
      return file.path;
    case "folder":
      return folderOf(file.path) ?? "";
    case "ext":
      return own.slice(basename.length + 1);
    case "size":
      return file.size;
    case "ctime":
      return file.created / 1000;
    case "mtime":
      return file.modified / 1000;
    case "tags":
      return data.tags;
    default:
      return null;
  }
}

/** Returns a property of a note or a file in the form in which it is compared. */
function findProperty(
  note: IndexedNote,
  { scope, name }: Property,
): Pick<NoteProperty, "isList" | "items"> | undefined {
  if (scope !== "file") {
    return note.data.properties.get(fold(name));
  }
  const value = fileValue(note, name);
  if (Array.isArray(value)) {
    return { isList: true, items: value.map(toItem) };
  }
  if (name === "ctime" || name === "mtime") {
    const number = Number(value);
    return { isList: false, items: [{ kind: "date", number, text: null }] };
  }
  return { isList: false, items: [toItem(value)] };
}

/** Compares two values and returns a negative number, zero or a positive number. */
function order<T extends number | string>(first: T, second: T): number {
  return first < second ? -1 : Number(first > second);
}

/** Compares a value with the value of a condition. Returns null if their kinds differ. */
function compareItem(item: Item, { type, value }: Literal): number | null {
  if (type === "text") {
    const isText = item.kind !== "number" && item.kind !== "boolean";
    return isText && item.text !== null ? order(item.text, value) : null;
  }
  const number = type === "date" ? parseDate(value) : Number(value);
  return item.kind === type && item.number !== null && number !== null
    ? order(item.number, number)
    : null;
}

/** Checks a list or a text for a value. */
function contains(
  { isList, items }: Pick<NoteProperty, "isList" | "items">,
  { type, value }: Literal,
  place: "anywhere" | "start" | "end",
): boolean {
  if (type === "number" || type === "boolean") {
    return isList && items.some((item) => item.number === Number(value));
  }
  if (isList) {
    return place === "anywhere" && items.some((item) => item.text === value);
  }
  const text = items[0]?.text;
  if (!text) {
    return false;
  }
  switch (place) {
    case "anywhere":
      return text.includes(value);
    case "start":
      return text.startsWith(value);
    case "end":
      return text.endsWith(value);
  }
}

/** Returns true if a note satisfies a filter. */
function matches(note: IndexedNote, filter: Filter): boolean {
  switch (filter.type) {
    case "and":
      return filter.filters.every((item) => matches(note, item));
    case "or":
      return filter.filters.some((item) => matches(note, item));
    case "not":
      return !matches(note, filter.filter);
    case "compare": {
      const property = findProperty(note, filter.property);
      const [item] = property?.isList ? [] : (property?.items ?? []);
      const result = item ? compareItem(item, filter.value) : null;
      if (result === null) {
        return false;
      }
      return {
        equal: result === 0,
        less: result < 0,
        lessOrEqual: result <= 0,
        greater: result > 0,
        greaterOrEqual: result >= 0,
      }[filter.operator];
    }
    case "contains": {
      const property = findProperty(note, filter.property);
      return property ? contains(property, filter.value, filter.place) : false;
    }
    case "isEmpty":
      return (findProperty(note, filter.property)?.items ?? []).every(
        ({ kind }) => kind === "empty",
      );
    case "hasProperty":
      return note.data.properties.has(fold(filter.name));
    case "hasTag": {
      const tag = fold(filter.tag.replace(/^#+/, ""));
      return note.data.tags.some(
        (item) => item === tag || item.startsWith(`${tag}/`),
      );
    }
    case "inFolder": {
      const folder = filter.folder.replace(/^\/+|\/+$/g, "");
      const own = folderOf(note.file.path) ?? "";
      return !folder || own === folder || own.startsWith(`${folder}/`);
    }
  }
}

/**
 * Compares two notes by one property.
 *
 * - puts the notes without a value at the end in both directions
 * - compares the kinds, the numbers and then the texts
 */
function compareNotes(
  first: IndexedNote,
  second: IndexedNote,
  { property, isDescending }: SortKey,
): number {
  const direction = isDescending ? -1 : 1;
  if (property.scope === "file" && /^(?:base)?name$/.test(property.name)) {
    return order(first.data.sort, second.data.sort) * direction;
  }
  const [a, b] = [first, second].map((note) =>
    findProperty(note, property)?.items.find(({ kind }) => kind !== "empty"),
  );
  if (!a || !b) {
    return Number(!a) - Number(!b);
  }
  return (
    (KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) ||
      order(a.number ?? 0, b.number ?? 0) ||
      order(fold(a.text ?? ""), fold(b.text ?? ""))) * direction
  );
}

/** Returns the notes that satisfy a filter, in the requested order. */
export function queryNotes(
  notes: IndexedNote[],
  { filter, sort, columns, limit }: TableQuery,
): TableRows {
  const found = notes.filter((note) => matches(note, filter));
  found.sort((first, second) => {
    for (const key of sort) {
      const result = compareNotes(first, second, key);
      if (result) {
        return result;
      }
    }
    return (
      order(first.data.sort, second.data.sort) ||
      order(first.file.path, second.file.path)
    );
  });
  return {
    total: found.length,
    rows: found.slice(0, limit).map((note) => ({
      path: note.file.path,
      values: columns.map(({ scope, name }) =>
        scope === "file"
          ? fileValue(note, name)
          : (note.data.properties.get(fold(name))?.value ?? null),
      ),
    })),
  };
}

/** Returns the properties that occur in the notes, with the most frequent kind of their values. */
export function listKnownProperties(notes: IndexedNote[]): KnownProperty[] {
  const found = new Map<
    string,
    { label: string; isList: boolean; counts: Map<Item["kind"], number> }
  >();
  for (const { data } of notes) {
    for (const [name, { label, isList, items }] of data.properties) {
      const known = found.get(name) ?? { label, isList, counts: new Map() };
      found.set(name, known);
      known.isList ||= isList;
      known.label = known.label < label ? known.label : label;
      for (const { kind } of items) {
        known.counts.set(kind, (known.counts.get(kind) ?? 0) + 1);
      }
    }
  }
  return [...found]
    .sort(([first], [second]) => order(first, second))
    .map(([, { label, isList, counts }]) => {
      const [kind = "empty"] =
        [...counts]
          .filter(([item]) => item !== "empty")
          .sort(([, first], [, second]) => second - first)[0] ?? [];
      return { name: label, kind: kind === "empty" ? "text" : kind, isList };
    });
}
