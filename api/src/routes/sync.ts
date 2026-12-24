/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://www.postgresql.org/docs/current/queries-with.html#QUERIES-WITH-RECURSIVE
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag
 */
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db, type Transaction } from "../db/client";
import { folders, notes } from "../db/schema";
import { changeTree } from "../db/tree";
import { userPlugin } from "../user";
import { isTitleFree, saveContent, saveLinks } from "./notes";

/** Largest number of notes whose contents one request returns. */
const MAX_CONTENTS = 20;

/** Characters that a part of a path cannot have. */
const RESERVED = /[\p{Cc}\\]/u;

const pathSchema = t.String({ minLength: 1, maxLength: 4000 });
const contentSchema = t.String({ maxLength: 500_000 });
const versionSchema = t.Integer();
const idSchema = t.String({ format: "uuid" });
const paramsSchema = t.Object({ id: idSchema });

/** Place of a note in the folder tree. */
interface Place {
  folderId: string | null;
  title: string;
}

/** Path and version of a note on the server. */
interface Entry {
  id: string;
  path: string;
  version: number;
}

/** Part of the notes of a user with the hash of their paths and versions. */
interface Bucket {
  hash: string;
  notes: Entry[];
}

/** Returns the hash of a value. */
function hashOf(value: unknown): string {
  return Bun.hash(JSON.stringify(value)).toString(36);
}

/** Divides notes into buckets by the first characters of their identifiers. */
function divide(entries: Entry[]): Map<string, Bucket> {
  const buckets = new Map<string, Bucket>();
  for (const [key, notes] of Map.groupBy(entries, ({ id }) => id.slice(0, 2))) {
    buckets.set(key, { hash: hashOf(notes), notes });
  }
  return buckets;
}

/** Splits a path into names. Returns null if one of them cannot be a name of a file. */
function splitPath(path: string): string[] | null {
  const names = path.normalize("NFC").split("/");
  const isValid = names.every(
    (name) =>
      name.trim() !== "" &&
      !name.startsWith(".") &&
      name.length <= 255 &&
      !RESERVED.test(name),
  );
  return isValid ? names : null;
}

/** Finds or creates the folders of a path and returns the place of its note. */
async function createPlace(
  tx: Transaction,
  userId: string,
  names: string[],
): Promise<Place> {
  let folderId: string | null = null;
  for (const name of names.slice(0, -1)) {
    const parent: string | null = folderId;
    const [found]: { id: string }[] = await tx
      .select({ id: folders.id })
      .from(folders)
      .where(
        and(
          eq(folders.userId, userId),
          parent ? eq(folders.parentId, parent) : isNull(folders.parentId),
          sql`lower(normalize(${folders.name}, NFC)) = lower(${name})`,
        ),
      )
      .orderBy(sql`${folders.name} <> ${name}`, folders.createdAt, folders.id)
      .limit(1);
    const [folder]: { id: string }[] = found
      ? [found]
      : await tx
          .insert(folders)
          .values({ userId, parentId: parent, name })
          .returning({ id: folders.id });
    folderId = folder.id;
  }
  return { folderId, title: names[names.length - 1] };
}

/** Deletes a folder and its parents while they are empty. */
async function deleteEmptyFolders(
  tx: Transaction,
  folderId: string | null,
): Promise<void> {
  let id = folderId;
  while (id) {
    const rows: { parentId: string | null }[] = await tx
      .delete(folders)
      .where(
        and(
          eq(folders.id, id),
          sql`not exists (select 1 from notes n where n.folder_id = ${id})`,
          sql`not exists (select 1 from folders f where f.parent_id = ${id})`,
        ),
      )
      .returning({ parentId: folders.parentId });
    id = rows[0]?.parentId ?? null;
  }
}

/** Selects the paths and the versions of all notes of a user. */
async function selectEntries(userId: string): Promise<Entry[]> {
  const rows = (await db.execute(sql`
    with recursive tree as (
      select id, name as path from folders
      where user_id = ${userId} and parent_id is null
      union all
      select f.id, tree.path || '/' || f.name
      from folders f join tree on f.parent_id = tree.id
    )
    select n.id, n.version,
      case when tree.id is null then n.title
        else tree.path || '/' || n.title end as path
    from notes n left join tree on tree.id = n.folder_id
    where n.user_id = ${userId}
    order by n.id
  `)) as unknown as Entry[];
  return rows.map(({ id, path, version }) => ({ id, path, version }));
}

/** Selects the note of a user for a change. */
async function selectNote(tx: Transaction, userId: string, id: string) {
  const [note] = await tx
    .select({
      folderId: notes.folderId,
      title: notes.title,
      content: notes.content,
      version: notes.version,
    })
    .from(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, userId)));
  return note;
}

/** Routes that synchronize folders of files with the notes of the account. A path has no extension. */
export const syncRoutes = new Elysia({ prefix: "/sync" })
  .use(userPlugin)
  .get(
    "/notes",
    async ({ userId, headers, set, status }) => {
      const buckets = divide(await selectEntries(userId));
      const hashes = Object.fromEntries(
        [...buckets].map(([key, { hash }]) => [key, hash]),
      );
      const answer = { userId, buckets: hashes };
      const tag = `"${hashOf(answer)}"`;
      set.headers.etag = tag;
      set.headers["cache-control"] = "private, no-cache";
      return headers["if-none-match"] === tag ? status(304) : answer;
    },
    { signedIn: true },
  )
  .post(
    "/buckets",
    async ({ userId, body }) => {
      const buckets = divide(await selectEntries(userId));
      return Object.fromEntries(
        body.keys.map((key) => [key, buckets.get(key) ?? null]),
      );
    },
    {
      signedIn: true,
      body: t.Object({
        keys: t.Array(t.String({ pattern: "^[0-9a-f]{2}$" }), {
          minItems: 1,
          maxItems: 256,
        }),
      }),
    },
  )
  .post(
    "/contents",
    ({ userId, body }) =>
      db
        .select({
          id: notes.id,
          content: notes.content,
          version: notes.version,
        })
        .from(notes)
        .where(and(eq(notes.userId, userId), inArray(notes.id, body.ids))),
    {
      signedIn: true,
      body: t.Object({
        ids: t.Array(idSchema, { minItems: 1, maxItems: MAX_CONTENTS }),
      }),
    },
  )
  .post(
    "/notes",
    ({ userId, body, status }) => {
      const names = splitPath(body.path);
      if (!names) {
        return status(422, { error: "invalid_path" });
      }
      return changeTree(userId, async (tx) => {
        const place = await createPlace(tx, userId, names);
        if (!(await isTitleFree(tx, userId, place.folderId, place.title))) {
          return status(409, { error: "note_exists" });
        }
        const [note] = await tx
          .insert(notes)
          .values({ userId, ...place, content: body.content })
          .returning({ id: notes.id, version: notes.version });
        await saveLinks(tx, note.id, body.content);
        return status(201, note);
      });
    },
    {
      signedIn: true,
      body: t.Object({ path: pathSchema, content: contentSchema }),
    },
  )
  .put(
    "/notes/:id/content",
    ({ userId, params, body, status }) =>
      changeTree(userId, async (tx) => {
        const note = await selectNote(tx, userId, params.id);
        if (!note) {
          return status(404, { error: "note_not_found" });
        }
        if (note.version !== body.version) {
          return status(409, { error: "note_changed" });
        }
        await saveContent(tx, params.id, body.content);
        return { version: note.version + 1 };
      }),
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Object({ content: contentSchema, version: versionSchema }),
    },
  )
  .put(
    "/notes/:id/path",
    ({ userId, params, body, status }) => {
      const names = splitPath(body.path);
      if (!names) {
        return status(422, { error: "invalid_path" });
      }
      return changeTree(userId, async (tx) => {
        const note = await selectNote(tx, userId, params.id);
        if (!note) {
          return status(404, { error: "note_not_found" });
        }
        const place = await createPlace(tx, userId, names);
        const { folderId, title } = place;
        if (!(await isTitleFree(tx, userId, folderId, title, params.id))) {
          return status(409, { error: "note_exists" });
        }
        await tx
          .update(notes)
          .set({ ...place, updatedAt: sql`now()` })
          .where(eq(notes.id, params.id));
        await deleteEmptyFolders(tx, note.folderId);
        return status(204);
      });
    },
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Object({ path: pathSchema }),
    },
  )
  .delete(
    "/notes/:id",
    ({ userId, params, query, status }) =>
      changeTree(userId, async (tx) => {
        const note = await selectNote(tx, userId, params.id);
        if (!note) {
          return status(204);
        }
        if (note.version !== query.version) {
          return status(409, { error: "note_changed" });
        }
        await tx.delete(notes).where(eq(notes.id, params.id));
        await deleteEmptyFolders(tx, note.folderId);
        return status(204);
      }),
    {
      signedIn: true,
      params: paramsSchema,
      query: t.Object({ version: versionSchema }),
    },
  );
