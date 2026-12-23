/**
 * @see https://elysiajs.com/essential/plugin.html
 * @see https://elysiajs.com/patterns/error-handling.html
 */
import { sql } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "./db/client";
import { accountRoutes } from "./routes/account";
import { folderRoutes } from "./routes/folders";
import { noteRoutes } from "./routes/notes";
import { syncRoutes } from "./routes/sync";

/** HTTP application of the service. */
export const app = new Elysia()
  .onError(({ code, error, status }) => {
    if (code === "VALIDATION" || code === "PARSE") {
      return status(422, { error: "invalid_request" });
    }
    if (code === "NOT_FOUND") {
      return status(404, { error: "not_found" });
    }
    console.error(error);
    return status(500, { error: "internal" });
  })
  .get("/health", async () => {
    await db.execute(sql`select 1`);
    return { status: "ok" };
  })
  .group("/api", (api) =>
    api.use(accountRoutes).use(folderRoutes).use(noteRoutes).use(syncRoutes),
  );
