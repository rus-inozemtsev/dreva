/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 * @see https://react.dev/reference/react/cache
 */
import { headers } from "next/headers";
import { cache } from "react";
import { apiUrl } from "@/lib/env";
import type { Account } from "@/lib/types";

/** Account with its language. */
interface SavedAccount extends Account {
  language: string | null;
}

/**
 * Finds out who has opened the page. The API gets one request for each page.
 *
 * - returns "guest" without cookies and without a session
 * - returns "unknown" and writes an error to the log if the API is not available
 */
export const getVisitor = cache(
  async (): Promise<SavedAccount | "guest" | "unknown"> => {
    const cookie = (await headers()).get("cookie");
    if (!cookie) {
      return "guest";
    }
    try {
      const response = await fetch(apiUrl("/api/me"), {
        headers: { cookie },
        cache: "no-store",
      });
      if (response.ok) {
        return await response.json();
      }
      if (response.status === 401) {
        return "guest";
      }
      console.error(`Dreva API answered with status ${response.status}`);
    } catch (error) {
      console.error("Dreva API is not available:", error);
    }
    return "unknown";
  },
);
