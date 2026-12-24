import { AppError } from "@/lib/app-error";
import type { SortKey } from "@/lib/base-file";
import type { Kind } from "@/lib/conditions";
import {
  type Filter,
  formatColumn,
  type Property,
  parseColumn,
} from "@/lib/expressions";
import { type PropertyValue, setProperty } from "@/lib/front-matter";
import type { NoteStore } from "@/lib/note-store";
import { fileName } from "@/lib/paths";
import type { Vault } from "@/lib/vault/vault";

/** Property that occurs in the notes. */
export interface KnownProperty {
  name: string;
  kind: "text" | "number" | "boolean" | "date";
  isList: boolean;
}

/** Value of a cell. */
export type CellValue = PropertyValue | { [key: string]: CellValue };

/** Note with the values of the columns. */
export interface TableRow {
  path: string;
  values: CellValue[];
}

/** Notes of a table. */
export interface TableRows {
  rows: TableRow[];
  /** Number of all notes that satisfy the filter. */
  total: number;
}

/** Properties of files that the user can choose, with the kinds of their values. */
const FILE_PROPERTIES: Record<string, Kind> = {
  basename: "text",
  tags: "list",
  folder: "folder",
  ctime: "date",
  mtime: "date",
  size: "number",
  ext: "text",
  path: "text",
};

/** Converts a name to the form in which names are compared. */
function fold(name: string): string {
  return name.normalize("NFC").toLowerCase();
}

/** Returns true if a column shows the name of the note. */
export function isTitle({ scope, name }: Property): boolean {
  return scope === "file" && (name === "name" || name === "basename");
}

/** Returns the kind of the values of a property. */
export function kindOf(
  { scope, name }: Property,
  known: KnownProperty[],
): Kind {
  if (scope === "file") {
    return FILE_PROPERTIES[name] ?? "text";
  }
  const property = known.find((item) => fold(item.name) === fold(name));
  return property?.isList ? "list" : (property?.kind ?? "text");
}

/** Returns the name of a property for the user. Takes the names of the properties of files. */
export function labelOf(
  property: Property,
  names: Record<string, string>,
  labels?: Map<string, string>,
): string {
  const { scope, name } = property;
  return (
    labels?.get(formatColumn(property)) ??
    (scope === "file"
      ? (names[isTitle(property) ? "basename" : name] ?? name)
      : name)
  );
}

/** Returns the properties of the files and of the notes that the user can choose. */
export function listProperties(known: KnownProperty[]): Property[] {
  return [
    ...Object.keys(FILE_PROPERTIES).map((name): Property => ({
      scope: "file",
      name,
    })),
    ...known.map(({ name }): Property => ({ scope: "note", name })),
  ];
}

/** Loads the notes of a table. Columns with formulas get no values. */
export async function loadRows(
  vault: Vault,
  filter: Filter,
  sort: SortKey[],
  columns: Property[],
  limit: number,
): Promise<TableRows> {
  const isKnown = ({ scope }: Property) => scope !== "formula";
  const requested = columns.filter(isKnown);
  const { rows, total } = await vault.query({
    filter,
    sort: sort.filter(({ property }) => isKnown(property)),
    columns: requested,
    limit,
  });
  return {
    total,
    rows: rows.map(({ path, values }) => ({
      path,
      values: columns.map(
        (column) => values[requested.indexOf(column)] ?? null,
      ),
    })),
  };
}

/** Returns the text of a value for a cell. Shows links by their names. */
export function describeValue(property: Property, value: CellValue): string {
  if (value === null) {
    return "";
  }
  if (Array.isArray(value)) {
    return value.map((item) => describeValue(property, item)).join(", ");
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  if (
    typeof value === "number" &&
    property.scope === "file" &&
    property.name !== "size"
  ) {
    return new Date(value * 1000).toLocaleString([], {
      dateStyle: "short",
      timeStyle: "short",
    });
  }
  return String(value).replace(
    /\[\[(?:[^[\]|]*\|)?([^[\]|]+)\]\]/g,
    (_, name: string) => fileName(name),
  );
}

/** Returns the text of a value for a field, or null if a field cannot show the value. */
export function toFieldText(value: CellValue): string | null {
  if (value === null) {
    return "";
  }
  if (Array.isArray(value)) {
    const items = value.map(toFieldText);
    return items.some((item) => item === null || item.includes(","))
      ? null
      : items.join(", ");
  }
  return typeof value === "object" ? null : String(value);
}

/**
 * Converts the text of a field to a value of a property.
 *
 * - returns nothing for an empty text
 * - divides the text of a list by commas
 * - converts a number if the previous value or the other notes have numbers
 */
export function fromFieldText(
  text: string,
  previous: CellValue,
  kind: Kind,
): PropertyValue {
  const trimmed = text.trim();
  if (Array.isArray(previous) || (previous === null && kind === "list")) {
    const isNumeric =
      Array.isArray(previous) &&
      previous.length > 0 &&
      previous.every((item) => typeof item === "number");
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) =>
        fromFieldText(item, isNumeric ? 0 : "", isNumeric ? "number" : "text"),
      );
  }
  if (!trimmed) {
    return null;
  }
  const isNumber =
    typeof previous === "number" || (previous === null && kind === "number");
  const number = Number(trimmed.replace(",", "."));
  return isNumber && Number.isFinite(number) ? number : trimmed;
}

/** Saves a property of a note to its file. Throws an error if the note has unsaved text. */
export async function saveProperty(
  notes: NoteStore,
  path: string,
  column: string,
  value: PropertyValue,
): Promise<void> {
  const session = await notes.open(path);
  const { draft, state } = session.getSnapshot();
  if (state === "conflict" || state === "missing") {
    throw new AppError("unsaved");
  }
  try {
    session.edit(setProperty(draft, parseColumn(column).name, value));
  } finally {
    await notes.close(session);
  }
  if (session.isDirty) {
    throw new AppError("unsaved");
  }
}
