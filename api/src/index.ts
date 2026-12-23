/**
 * @see https://orm.drizzle.team/docs/migrations
 * @see https://elysiajs.com/patterns/deploy.html
 */
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { app } from "./app";
import { db } from "./db/client";
import { env } from "./env";

await migrate(db, { migrationsFolder: "drizzle" });

app.listen(env.port);

console.log(`Dreva API is listening on port ${env.port}`);
