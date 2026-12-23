/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/update
 * @see https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE
 * @see https://www.postgresql.org/docs/current/functions-string.html
 */
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db, type Transaction } from "../db/client";
import { noteLinks, notes } from "../db/schema";
import { deriveTitle, findLinks, isValidTitle, renameLinks } from "../links";
import { userPlugin } from "../user";
import { changeTree, hasFolder } from "./folders";

/** Largest number of search results. */
const MAX_RESULTS = 50;

/** Number of characters in the excerpt of a search result. */
const EXCERPT_LENGTH = 160;

/** Number of characters in the excerpt before the found word. */
const EXCERPT_LEAD = 40;

/** Title of a note without a title and without text. */
const DEFAULT_TITLE = "Untitled";

/** Fields of a note in the list. */
const summaryFields = {
  id: notes.id,
  folderId: notes.folderId,
  title: notes.title,
  updatedAt: notes.updatedAt,
};

/** Fields of an open note. */
const fields = {
  ...summaryFields,
  content: notes.content,
  version: notes.version,
};

const titleSchema = t.String({ minLength: 1, maxLength: 200 });
const contentSchema = t.String({ maxLength: 500_000 });
const folderSchema = t.Nullable(t.String({ format: "uuid" }));
const paramsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/** Condition that selects a note of a user. */
function ownNote(userId: string, id: string) {
  return and(eq(notes.id, id), eq(notes.userId, userId));
}

/** Condition that selects the note of a user with the given title. */
function sameTitle(userId: string, title: string) {
  return and(
    eq(notes.userId, userId),
    sql`lower(${notes.title}) = lower(${title})`,
  );
}

/** Escapes the wildcards of a search pattern. */
function escapePattern(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

/** Builds the conditions that require each word in the title or in the content. */
function matchWords(words: string[]): (SQL | undefined)[] {
  return words.map((word) => {
    const pattern = `%${escapePattern(word)}%`;
    return or(ilike(notes.title, pattern), ilike(notes.content, pattern));
  });
}

/**
 * Finds a free title for a new note.
 *
 * - returns the given title if no note has it
 * - otherwise adds the first free number to it
 */
export async function findFreeTitle(
  tx: Transaction,
  userId: string,
  title: string,
): Promise<string> {
  const rows = await tx
    .select({ title: sql<string>`lower(${notes.title})` })
    .from(notes)
    .where(
      and(
        eq(notes.userId, userId),
        ilike(notes.title, `${escapePattern(title)}%`),
      ),
    );
  const taken = new Set(rows.map((row) => row.title));
  let candidate = title;
  for (let number = 2; taken.has(candidate.toLowerCase()); number += 1) {
    candidate = `${title} ${number}`;
  }
  return candidate;
}

/** Checks that a folder has no other note with a title. */
export async function isTitleFree(
  tx: Transaction,
  userId: string,
  folderId: string | null,
  title: string,
  exceptId?: string,
): Promise<boolean> {
  const [note] = await tx
    .select({ id: notes.id })
    .from(notes)
    .where(
      and(
        eq(notes.userId, userId),
        folderId ? eq(notes.folderId, folderId) : isNull(notes.folderId),
        sql`${notes.titleKey} = lower(normalize(${title}, NFC))`,
        exceptId ? ne(notes.id, exceptId) : undefined,
      ),
    )
    .limit(1);
  return !note;
}

/** Replaces the saved links of a note with the links in its content. */
export async function saveLinks(
  tx: Transaction,
  sourceId: string,
  content: string,
): Promise<void> {
  await tx.delete(noteLinks).where(eq(noteLinks.sourceId, sourceId));
  const titles = findLinks(content);
  if (titles.length > 0) {
    await tx
      .insert(noteLinks)
      .values(
        titles.map((title) => ({ sourceId, target: sql`lower(${title})` })),
      )
      .onConflictDoNothing();
  }
}

/** Saves a new content of a note with its links. */
export async function saveContent(
  tx: Transaction,
  id: string,
  content: string,
): Promise<void> {
  await tx
    .update(notes)
    .set({
      content,
      version: sql`${notes.version} + 1`,
      updatedAt: sql`now()`,
    })
    .where(eq(notes.id, id));
  await saveLinks(tx, id, content);
}

/** Selects the notes of a user that link to a title, except the given note. */
function selectSources(
  tx: Transaction | typeof db,
  userId: string,
  title: string,
  exceptId: string,
) {
  return tx
    .select({ id: notes.id, title: notes.title, content: notes.content })
    .from(noteLinks)
    .innerJoin(notes, eq(notes.id, noteLinks.sourceId))
    .where(
      and(
        eq(notes.userId, userId),
        sql`${noteLinks.target} = lower(${title})`,
        ne(notes.id, exceptId),
      ),
    )
    .orderBy(asc(sql`lower(${notes.title})`));
}

/** Routes of the notes. */
export const noteRoutes = new Elysia({ prefix: "/notes" })
  .use(userPlugin)
  .get(
    "/",
    ({ userId }) =>
      db
        .select(summaryFields)
        .from(notes)
        .where(eq(notes.userId, userId))
        .orderBy(asc(sql`lower(${notes.title})`)),
    { signedIn: true },
  )
  .get(
    "/search",
    ({ userId, query }) => {
      const words = query.q.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        return [];
      }
      const position = sql`position(lower(${words[0]}) in lower(${notes.content}))`;
      const start = sql`greatest(1, ${position} - ${EXCERPT_LEAD}::int)`;
      return db
        .select({
          ...summaryFields,
          excerpt: sql<string>`substring(${notes.content} from ${start} for ${EXCERPT_LENGTH}::int)`,
        })
        .from(notes)
        .where(and(eq(notes.userId, userId), ...matchWords(words)))
        .orderBy(
          desc(ilike(notes.title, `%${escapePattern(words[0])}%`)),
          desc(notes.updatedAt),
        )
        .limit(MAX_RESULTS);
    },
    { signedIn: true, query: t.Object({ q: t.String({ maxLength: 200 }) }) },
  )
  .get(
    "/:id",
    async ({ userId, params, status }) => {
      const [note] = await db
        .select(fields)
        .from(notes)
        .where(ownNote(userId, params.id));
      if (!note) {
        return status(404, { error: "note_not_found" });
      }
      const sources = await selectSources(db, userId, note.title, note.id);
      return {
        ...note,
        backlinks: sources.map(({ id, title }) => ({ id, title })),
      };
    },
    { signedIn: true, params: paramsSchema },
  )
  .post(
    "/",
    ({ userId, body, status }) => {
      const given = body.title?.trim();
      if (given && !isValidTitle(given)) {
        return status(422, { error: "invalid_title" });
      }
      const text = body.content ?? "";
      const draft = given
        ? { title: given, content: text }
        : (deriveTitle(text) ?? { title: DEFAULT_TITLE, content: text });
      return changeTree(userId, async (tx) => {
        const { folderId } = body;
        if (folderId && !(await hasFolder(tx, userId, folderId))) {
          return status(404, { error: "folder_not_found" });
        }
        const [note] = await tx
          .insert(notes)
          .values({
            userId,
            folderId,
            title: await findFreeTitle(tx, userId, draft.title),
            content: draft.content,
          })
          .returning(fields);
        await saveLinks(tx, note.id, note.content);
        return status(201, note);
      });
    },
    {
      signedIn: true,
      body: t.Object({
        title: t.Optional(titleSchema),
        content: t.Optional(contentSchema),
        folderId: t.Optional(folderSchema),
      }),
    },
  )
  .patch(
    "/:id",
    ({ userId, params, body, status }) => {
      const title = body.title?.trim();
      if (title !== undefined && !isValidTitle(title)) {
        return status(422, { error: "invalid_title" });
      }
      if (body.content !== undefined && body.version === undefined) {
        return status(422, { error: "invalid_request" });
      }
      return changeTree(userId, async (tx) => {
        const { folderId } = body;
        const [note] = await tx
          .select(fields)
          .from(notes)
          .where(ownNote(userId, params.id));
        if (!note) {
          return status(404, { error: "note_not_found" });
        }
        if (body.content !== undefined && body.version !== note.version) {
          return status(409, { error: "note_changed" });
        }
        if (folderId && !(await hasFolder(tx, userId, folderId))) {
          return status(404, { error: "folder_not_found" });
        }

        const name = title ?? note.title;
        const place = folderId === undefined ? note.folderId : folderId;
        if (!(await isTitleFree(tx, userId, place, name, note.id))) {
          return status(409, { error: "note_exists" });
        }

        let content = body.content ?? note.content;
        if (title !== undefined && title !== note.title) {
          const [namesake] = await tx
            .select({ id: notes.id })
            .from(notes)
            .where(and(sameTitle(userId, title), ne(notes.id, note.id)))
            .limit(1);
          if (namesake) {
            return status(409, { error: "note_exists" });
          }
          content = renameLinks(content, note.title, title);
          const sources = await selectSources(tx, userId, note.title, note.id);
          for (const source of sources) {
            await saveContent(
              tx,
              source.id,
              renameLinks(source.content, note.title, title),
            );
          }
          await tx
            .update(notes)
            .set({ title, updatedAt: sql`now()` })
            .where(eq(notes.id, note.id));
        }
        if (folderId !== undefined && folderId !== note.folderId) {
          await tx.update(notes).set({ folderId }).where(eq(notes.id, note.id));
        }
        if (content !== note.content) {
          await saveContent(tx, note.id, content);
        }
        const [changed] = await tx
          .select(fields)
          .from(notes)
          .where(eq(notes.id, note.id));
        return changed;
      });
    },
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Partial(
        t.Object({
          title: titleSchema,
          content: contentSchema,
          folderId: folderSchema,
          /** Version of the content that the change is based on. */
          version: t.Integer(),
        }),
        { minProperties: 1 },
      ),
    },
  )
  .delete(
    "/:id",
    async ({ userId, params, status }) => {
      const rows = await db
        .delete(notes)
        .where(ownNote(userId, params.id))
        .returning({ id: notes.id });
      return rows.length > 0
        ? status(204)
        : status(404, { error: "note_not_found" });
    },
    { signedIn: true, params: paramsSchema },
  );
