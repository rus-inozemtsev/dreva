/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://dreva.test";
const ISSUER = "https://account.test/api/auth";
const PREVIOUS_ISSUER = "https://auth.test/api/auth";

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
process.env.AUTH_ISSUER = `${ISSUER}, ${PREVIOUS_ISSUER}`;
process.env.PUBLIC_URL = ORIGIN;

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");
const { folders } = await import("../src/db/schema");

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
function signToken(audience: string, typ = "at+jwt", issuer = ISSUER) {
  return new SignJWT({ azp: "dreva-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);
}

beforeAll(() => migrate(db, { migrationsFolder: "drizzle" }));
afterAll(() => authServer.stop(true));

test("rejects requests without a user", async () => {
  expect((await call("", "GET", "/sync/notes", undefined, {})).status).toBe(
    401,
  );
});

test("rejects a cookie on a change from another origin", async () => {
  const headers = { cookie: "session=a", origin: "https://other.test" };
  const body = { title: "a" };
  expect((await call("a", "POST", "/notes", body, headers)).status).toBe(401);
});

test("accepts only access tokens issued for this service", async () => {
  const send = async (token: string) =>
    (
      await call("", "GET", "/sync/notes", undefined, {
        authorization: `Bearer ${token}`,
      })
    ).status;
  expect(await send(await signToken(ORIGIN))).toBe(200);
  expect(await send(await signToken("https://other.test"))).toBe(401);
  expect(await send(await signToken(ORIGIN, "JWT"))).toBe(401);
  expect(await send("garbage")).toBe(401);
  expect(await send(await signToken(ORIGIN, "at+jwt", PREVIOUS_ISSUER))).toBe(
    200,
  );
  expect(
    await send(
      await signToken(ORIGIN, "at+jwt", "https://other.test/api/auth"),
    ),
  ).toBe(401);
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
  const rows = await db
    .select({ name: folders.name })
    .from(folders)
    .where(eq(folders.userId, user))
    .orderBy(asc(folders.name));
  expect(rows.map(({ name }) => name)).toEqual(["a", "c"]);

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

test("synchronizes a note that is added to the account", async () => {
  const user = "copier";
  await call(user, "POST", "/notes", { title: "Copy", content: "text" });
  const { buckets } = (await call(user, "GET", "/sync/notes")).body;
  const keys = Object.keys(buckets);
  const answer = await call(user, "POST", "/sync/buckets", { keys });
  expect(answer.body[keys[0]].notes).toMatchObject([
    { path: "Copy", version: 1 },
  ]);
});

test("has no routes that change notes without the synchronization", async () => {
  for (const [method, path] of [
    ["GET", "/folders"],
    ["GET", "/notes"],
    ["DELETE", `/notes/${crypto.randomUUID()}`],
  ]) {
    expect((await call("a", method, path)).status).toBe(404);
  }
});
