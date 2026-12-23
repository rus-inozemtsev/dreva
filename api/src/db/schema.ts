/**
 * @see https://orm.drizzle.team/docs/sql-schema-declaration
 * @see https://orm.drizzle.team/docs/indexes-constraints
 */
import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/** Folders of the users. A folder without a parent is at the top of the tree. */
export const folders = pgTable(
  "folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => folders.id),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("folders_user_id_idx").on(table.userId),
    index("folders_parent_id_idx").on(table.parentId),
  ],
);

/** Notes of the users. The titles in one folder differ without regard to case, as the names of files do. */
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    folderId: uuid("folder_id").references(() => folders.id),
    title: text("title").notNull(),
    /** Title in the form in which it is compared with others. */
    titleKey: text("title_key")
      .notNull()
      .generatedAlwaysAs(sql`lower(normalize(title, NFC))`),
    content: text("content").notNull(),
    /** Number that grows with each change of the content. */
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("notes_place_key")
      .on(table.userId, table.folderId, table.titleKey)
      .nullsNotDistinct(),
    index("notes_user_id_title_idx").on(
      table.userId,
      sql`lower(${table.title})`,
    ),
    index("notes_folder_id_idx").on(table.folderId),
  ],
);

/** Links in the contents of the notes. The target is a title in lower case and may have no note. */
export const noteLinks = pgTable(
  "note_links",
  {
    sourceId: uuid("source_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    target: text("target").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.sourceId, table.target] }),
    index("note_links_target_idx").on(table.target),
  ],
);
