/**
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS
 */
import { sql } from "drizzle-orm";
import { db, type Transaction } from "./client";

/**
 * Runs a change of the folder tree of a user.
 *
 * - opens a transaction
 * - waits until other changes of the same tree are finished
 * - runs the change
 */
export function changeTree<T>(
  userId: string,
  change: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`,
    );
    return change(tx);
  });
}
