/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/update
 * @see https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE
 */
import { and, eq, ilike, isNull, ne, sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import type { Transaction } from "../db/client";
import { noteLinks, notes } from "../db/schema";
import { changeTree } from "../db/tree";
import { deriveTitle, findLinks, isValidTitle } from "../links";
import { userPlugin } from "../user";

/** Title of a note without a title and without text. */
const DEFAULT_TITLE = "Untitled";

/** Fields of a new note in the answer. */
const fields = {
  id: notes.id,
  title: notes.title,
  content: notes.content,
  version: notes.version,
  updatedAt: notes.updatedAt,
};

const titleSchema = t.String({ minLength: 1, maxLength: 200 });
const contentSchema = t.String({ maxLength: 500_000 });

/** Escapes the wildcards of a search pattern. */
function escapePattern(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

/**
 * Finds a free title for a new note.
 *
 * - returns the given title if no note has it
 * - otherwise adds the first free number to it
 */
async function findFreeTitle(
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

/** Route that adds a note to the account. The Mac app calls it to copy a note. */
export const noteRoutes = new Elysia({ prefix: "/notes" }).use(userPlugin).post(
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
      const [note] = await tx
        .insert(notes)
        .values({
          userId,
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
    }),
  },
);
