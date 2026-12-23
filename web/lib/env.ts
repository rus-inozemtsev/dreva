/**
 * @see https://nextjs.org/docs/app/guides/environment-variables
 */

/**
 * Reads an address from the environment.
 *
 * - looks up the variable on every call
 * - throws an error if the variable is not set
 * - returns the parsed address
 */
function readUrl(name: string): URL {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return new URL(value);
}

/** Returns the public address of the website. */
export function publicUrl(): URL {
  return readUrl("PUBLIC_URL");
}

/** Returns the address of the waitlist API. */
export function waitlistUrl(): string {
  return readUrl("WAITLIST_URL").href;
}
