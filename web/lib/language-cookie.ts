/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
 */
import type { Locale } from "@/lib/locales";

/** Name of the cookie with the language of all products. */
export const LANGUAGE_COOKIE = "language";

/** Lifetime of the cookie in seconds. */
const MAX_AGE = 365 * 24 * 60 * 60;

/**
 * Builds the cookie that keeps the language of all products.
 *
 * - shares it with the neighboring sites of the parent domain
 * - limits it to encrypted connections if the site uses them
 */
export function languageCookie(
  locale: Locale,
  { hostname, protocol }: { hostname: string; protocol: string },
): string {
  const parent = hostname.split(".").slice(1).join(".");
  return [
    `${LANGUAGE_COOKIE}=${locale}`,
    `Max-Age=${MAX_AGE}`,
    "Path=/",
    "SameSite=Lax",
    parent.includes(".") && `Domain=${parent}`,
    protocol === "https:" && "Secure",
  ]
    .filter(Boolean)
    .join("; ");
}
