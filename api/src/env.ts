/**
 * @see https://bun.sh/docs/runtime/env
 */

/**
 * Reads a required environment variable.
 *
 * - looks up the variable by name
 * - throws an error if the variable is missing or empty
 * - returns the value
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return value;
}

/** Settings of the service. All of them come from the environment. */
export const env = {
  /** Connection string of the Postgres database. */
  databaseUrl: required("DATABASE_URL"),
  /** Address at which this service reaches the auth API. */
  authApiUrl: required("AUTH_API_URL"),
  /** Issuer of the access tokens. */
  authIssuer: required("AUTH_ISSUER"),
  /** Public origin of Dreva. It is the audience of the access tokens. */
  publicUrl: new URL(required("PUBLIC_URL")).origin,
  /** Port on which the service listens. */
  port: Number(process.env.PORT ?? 3000),
};
