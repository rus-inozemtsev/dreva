/**
 * @see https://swr.vercel.app/docs/error-handling
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive
 */

/** Error answer of the API. */
export class ApiError extends Error {
  /** Code of the error. */
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

/**
 * Sends a request to the API on the origin of the page.
 *
 * - encodes the body as JSON
 * - lets a deletion finish after the page closes
 * - reloads the page if the session has ended
 * - throws an error with the code from the answer
 * - returns the status and the decoded answer
 */
export async function send<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; data: T }> {
  const response = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    keepalive: method === "DELETE",
  });
  if (response.status === 401) {
    window.location.reload();
  }
  const text = await response.text();
  if (!response.ok) {
    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    throw new ApiError((isJson && JSON.parse(text).error) || "internal");
  }
  return {
    status: response.status,
    data: (text ? JSON.parse(text) : null) as T,
  };
}

/** Loads data for SWR. */
export async function load<T>(path: string): Promise<T> {
  return (await send<T>("GET", path)).data;
}
