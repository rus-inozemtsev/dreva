/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://dreva.test";
const ISSUER = "https://auth.test/api/auth";

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Languages of the users of the auth API. */
const languages = new Map<string, string>();

/** Auth API that knows one session and one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) => {
      const user = request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];
      return Response.json(
        user
          ? {
              user: {
                id: user,
                name: "Ann",
                email: "a@a.test",
                language: languages.get(user) ?? null,
              },
            }
          : null,
      );
    },
    "/api/auth/update-user": async (request) => {
      const user = request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];
      languages.set(user ?? "", (await request.json()).language);
      return Response.json({ status: true });
    },
    "/api/auth/sign-out": (request) =>
      new Response("{}", {
        status: request.headers.get("origin") === ORIGIN ? 200 : 403,
        headers: [
          ["set-cookie", "session=; Max-Age=0"],
          ["set-cookie", "data=; Max-Age=0"],
        ],
      }),
  },
});

process.env.AUTH_API_URL = authServer.url.href;
process.env.AUTH_ISSUER = ISSUER;
process.env.PUBLIC_URL = ORIGIN;

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");

/** Sends a request to the application on behalf of a user of the website. */
async function call(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {
    cookie: `session=${user}`,
    origin: ORIGIN,
  },
) {
  const response = await app.handle(
    new Request(`${ORIGIN}/api${path}`, {
      method,
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

/** Signs an access token. */
function signToken(audience: string, typ = "at+jwt") {
  return new SignJWT({ azp: "dreva-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(ISSUER)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);
}

beforeAll(() => migrate(db, { migrationsFolder: "drizzle" }));
afterAll(() => authServer.stop(true));

test("rejects requests without a user", async () => {
  expect((await call("", "GET", "/folders", undefined, {})).status).toBe(401);
});

test("rejects a cookie on a change from another origin", async () => {
  const headers = { cookie: "session=a", origin: "https://other.test" };
  const body = { title: "a" };
  expect((await call("a", "POST", "/notes", body, headers)).status).toBe(401);
});

test("accepts only access tokens issued for this service", async () => {
  const send = async (token: string) =>
    (
      await call("", "GET", "/notes", undefined, {
        authorization: `Bearer ${token}`,
      })
    ).status;
  expect(await send(await signToken(ORIGIN))).toBe(200);
  expect(await send(await signToken("https://other.test"))).toBe(401);
  expect(await send(await signToken(ORIGIN, "JWT"))).toBe(401);
  expect(await send("garbage")).toBe(401);
});

test("creates notes with titles from the text and without repetitions", async () => {
  const user = `c${Date.now()}`;
  const create = async (body: unknown) =>
    (await call(user, "POST", "/notes", body)).body;
  const line = await create({ content: "# Купить молоко\n\nи хлеб" });
  expect([line.title, line.content]).toEqual(["Купить молоко", "и хлеб"]);
  const marked = await create({ content: "see [[Other]] now" });
  expect([marked.title, marked.content]).toEqual([
    "see Other now",
    "see [[Other]] now",
  ]);
  expect((await create({ title: "купить МОЛОКО" })).title).toBe(
    "купить МОЛОКО 2",
  );
  expect((await create({})).title).toBe("Untitled");
  expect((await create({ content: "x".repeat(200) })).title).toHaveLength(80);
  expect((await call(user, "POST", "/notes", { title: "a|b" })).status).toBe(
    422,
  );
});

test("rejects a change that is based on an old version", async () => {
  const user = `v${Date.now()}`;
  const { body: note } = await call(user, "POST", "/notes", { title: "A" });
  const path = `/notes/${note.id}`;
  const change = (content: string, version?: number) =>
    call(user, "PATCH", path, { content, version });
  expect((await change("one", note.version)).body.version).toBe(2);
  expect((await change("two", note.version)).status).toBe(409);
  expect((await change("two")).status).toBe(422);
  expect((await call(user, "GET", path)).body.content).toBe("one");
});

test("shows backlinks and keeps the links after a rename", async () => {
  const user = `l${Date.now()}`;
  const create = async (title: string, content: string) =>
    (await call(user, "POST", "/notes", { title, content })).body;
  const source = await create(
    "Источник",
    "[[лён]] и [[Лён#Цвет|цветок]], [[мак]]",
  );
  const target = await create("Лён", "сам себе [[Лён]]");
  await call("other", "POST", "/notes", { title: "X", content: "[[Лён]]" });
  const open = async (id: string) =>
    (await call(user, "GET", `/notes/${id}`)).body;
  expect((await open(target.id)).backlinks).toEqual([
    { id: source.id, title: "Источник" },
  ]);

  const path = `/notes/${target.id}`;
  expect((await call(user, "PATCH", path, { title: "источник" })).status).toBe(
    409,
  );
  const renamed = await call(user, "PATCH", path, { title: "Лён $& синий" });
  expect(renamed.body.content).toBe("сам себе [[Лён $& синий]]");
  expect(renamed.body.version).toBe(target.version + 1);
  expect((await open(source.id)).content).toBe(
    "[[Лён $& синий]] и [[Лён $& синий#Цвет|цветок]], [[мак]]",
  );
  expect((await open(target.id)).backlinks).toHaveLength(1);
});

test("searches by all words and treats wildcards as text", async () => {
  const user = `s${Date.now()}`;
  await call(user, "POST", "/notes", {
    title: "Белы Лён 100%",
    content: `${"слово ".repeat(50)}васілёк тут`,
  });
  await call(user, "POST", "/notes", { title: "Чырвоны мак" });
  const find = async (q: string) =>
    (await call(user, "GET", `/notes/search?q=${encodeURIComponent(q)}`)).body;
  const [found] = await find("ВАСІЛЁК лён");
  expect(found.excerpt).toContain("васілёк тут");
  expect(await find("лён мак")).toHaveLength(0);
  expect(await find("%")).toHaveLength(1);
  expect(await find(" ")).toHaveLength(0);
});

test("keeps the tree valid and isolated between users", async () => {
  const user = `t${Date.now()}`;
  const create = async (name: string, parentId: string | null) =>
    (await call(user, "POST", "/folders", { name, parentId })).body.id;
  const top = await create("top", null);
  const middle = await create("middle", top);
  const bottom = await create("bottom", middle);
  const move = await call(user, "PATCH", `/folders/${top}`, {
    parentId: bottom,
  });
  expect(move.status).toBe(409);
  const foreign = await call("other", "POST", "/notes", {
    title: "x",
    folderId: top,
  });
  expect(foreign.status).toBe(404);
  expect((await call("other", "DELETE", `/folders/${top}`)).status).toBe(404);

  const { body: note } = await call(user, "POST", "/notes", {
    title: "m",
    folderId: middle,
  });
  const path = `/notes/${note.id}`;
  for (const method of ["GET", "DELETE"]) {
    expect((await call("other", method, path)).status).toBe(404);
  }
  expect((await call("other", "PATCH", path, { title: "y" })).status).toBe(404);

  expect((await call(user, "DELETE", `/folders/${middle}`)).status).toBe(204);
  expect((await call(user, "GET", "/notes")).body).toMatchObject([
    { id: note.id, folderId: top },
  ]);
  const tree = await call(user, "GET", "/folders");
  expect(
    tree.body.find((folder: { id: string }) => folder.id === bottom).parentId,
  ).toBe(top);
  const moved = await call(user, "PATCH", path, { folderId: null });
  expect(moved.body.folderId).toBeNull();
  expect((await call(user, "DELETE", path)).status).toBe(204);
  expect((await call(user, "DELETE", path)).status).toBe(404);
});

test("returns the user and passes on the cookies of the sign-out", async () => {
  const me = await call("a", "GET", "/me");
  expect(me.body).toEqual({
    id: "a",
    name: "Ann",
    email: "a@a.test",
    language: null,
  });
  const response = await app.handle(
    new Request(`${ORIGIN}/api/sign-out`, {
      method: "POST",
      headers: { cookie: "session=a", origin: ORIGIN },
    }),
  );
  expect(response.status).toBe(204);
  expect(response.headers.getSetCookie()).toHaveLength(2);
  const foreign = await call("a", "POST", "/sign-out", undefined, {
    cookie: "session=a",
    origin: "https://other.test",
  });
  expect(foreign.status).toBe(401);
});

test("changes the language of the account", async () => {
  const change = (language: string) =>
    call("linguist", "POST", "/language", { language });
  expect((await change("be")).status).toBe(204);
  expect((await change("de")).status).toBe(422);
  const me = await call("linguist", "GET", "/me");
  expect(me.body.language).toBe("be");
});

test("synchronizes notes by their paths", async () => {
  const user = "syncer";
  const create = (path: string, content = "text") =>
    call(user, "POST", "/sync/notes", { path, content });

  const first = await create("a/b/Лён", "[[x]]\r\n");
  expect(first.status).toBe(201);
  expect((await create("A/B/лён")).body).toEqual({ error: "note_exists" });
  expect((await create("a/Лён")).status).toBe(201);
  expect((await create("a/../x")).status).toBe(422);
  const { id } = first.body;

  const list = async (name = user) => {
    const { buckets } = (await call(name, "GET", "/sync/notes")).body;
    const keys = Object.keys(buckets);
    if (keys.length === 0) {
      return [];
    }
    const answer = await call(name, "POST", "/sync/buckets", { keys });
    const parts = Object.entries(answer.body) as [
      string,
      { hash: string; notes: { id: string; path: string }[] },
    ][];
    expect(parts.every(([key, { hash }]) => buckets[key] === hash)).toBe(true);
    return parts.flatMap(([, { notes }]) => notes);
  };
  expect((await list()).map(({ path }) => path).sort()).toEqual([
    "a/b/Лён",
    "a/Лён",
  ]);
  expect(await list("stranger")).toEqual([]);

  const contents = await call(user, "POST", "/sync/contents", { ids: [id] });
  expect(contents.body).toEqual([{ id, content: "[[x]]\r\n", version: 1 }]);
  expect(
    (await call("stranger", "POST", "/sync/contents", { ids: [id] })).body,
  ).toEqual([]);

  const write = (version: number) =>
    call(user, "PUT", `/sync/notes/${id}/content`, { content: "new", version });
  expect((await write(1)).body).toEqual({ version: 2 });
  expect((await write(1)).status).toBe(409);

  const move = (path: string) =>
    call(user, "PUT", `/sync/notes/${id}/path`, { path });
  expect((await move("a/лён")).status).toBe(409);
  expect((await move("c/New")).status).toBe(204);
  const folders = (await call(user, "GET", "/folders")).body as {
    name: string;
  }[];
  expect(folders.map(({ name }) => name)).toEqual(["a", "c"]);

  const remove = (version: number) =>
    call(user, "DELETE", `/sync/notes/${id}?version=${version}`);
  expect((await remove(1)).status).toBe(409);
  expect((await remove(2)).status).toBe(204);
  expect((await remove(2)).status).toBe(204);
  expect(await list()).toHaveLength(1);
});

test("answers without a body when the synchronized notes are the same", async () => {
  const request = (tag?: string) =>
    app.handle(
      new Request(`${ORIGIN}/api/sync/notes`, {
        headers: {
          cookie: "session=tagged",
          ...(tag ? { "if-none-match": tag } : {}),
        },
      }),
    );
  const tag = (await request()).headers.get("etag") ?? "";
  expect((await request(tag)).status).toBe(304);
  await call("tagged", "POST", "/sync/notes", { path: "n", content: "" });
  expect((await request(tag)).status).toBe(200);
});

test("keeps notes with the same title when their folder is deleted", async () => {
  const user = "namesakes";
  for (const path of ["x/Same", "Same"]) {
    await call(user, "POST", "/sync/notes", { path, content: path });
  }
  const [folder] = (await call(user, "GET", "/folders")).body;
  const [inside] = (
    (await call(user, "GET", "/notes")).body as {
      id: string;
      folderId: string;
    }[]
  ).filter((note) => note.folderId);
  const move = { folderId: null };
  expect((await call(user, "PATCH", `/notes/${inside.id}`, move)).status).toBe(
    409,
  );
  expect((await call(user, "DELETE", `/folders/${folder.id}`)).status).toBe(
    204,
  );
  const titles = (await call(user, "GET", "/notes")).body as {
    title: string;
  }[];
  expect(titles.map(({ title }) => title)).toEqual(["Same", "Same 2"]);
});
