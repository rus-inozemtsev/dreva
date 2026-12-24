/**
 * @see https://github.com/rus-inozemtsev/dreva#api
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch#exceptions
 */
import { AppError } from "@/lib/app-error";

/** Largest number of notes whose contents one request returns. */
export const MAX_CONTENTS = 20;

/** Largest length of a text that the server accepts, in UTF-16 units. */
export const MAX_LENGTH = 500_000;

/** Path and version of a note on the server. The path has no extension. */
export interface RemoteNote {
  id: string;
  path: string;
  version: number;
}

/** All notes of the account. */
export interface Manifest {
  userId: string;
  notes: RemoteNote[];
}

/** Text of a note on the server. */
export interface RemoteContent {
  id: string;
  content: string;
  version: number;
}

/**
 * Notes of the account on the server.
 *
 * - a change of another version of a note fails with the error "changed"
 * - a taken path fails with the error "exists"
 * - a path that the server does not accept fails with the error "invalidName"
 */
export interface Remote {
  /** Returns the paths and the versions of all notes. */
  list(): Promise<Manifest>;
  /** Returns the texts of notes. Skips the notes that do not exist. */
  contents(ids: string[]): Promise<RemoteContent[]>;
  create(
    path: string,
    content: string,
  ): Promise<{ id: string; version: number }>;
  /** Saves a text and returns the new version. */
  write(id: string, content: string, version: number): Promise<number>;
  relocate(id: string, path: string): Promise<void>;
  delete(id: string, version: number): Promise<void>;
}

/** Part of the notes with its hash. */
interface Bucket {
  hash: string;
  notes: RemoteNote[];
}

/** Returns the reason of a refusal by the status and the body of the answer. */
async function refusal(response: Response): Promise<AppError> {
  switch (response.status) {
    case 401:
      return new AppError("signedOut");
    case 404:
      return new AppError("changed");
    case 409: {
      const { error } = await response.json();
      return new AppError(error === "note_exists" ? "exists" : "changed");
    }
    case 422:
      return new AppError("invalidName");
    case 502:
    case 503:
    case 504:
      return new AppError("offline");
    default:
      return new AppError("failed", { cause: response.status });
  }
}

/** Sends a request and returns the successful answer. */
async function request(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`/api/sync${path}`, {
      method,
      cache: "no-store",
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new AppError("offline", { cause: error });
  }
  if (!response.ok && response.status !== 304) {
    throw await refusal(response);
  }
  return response;
}

/** Notes of the signed-in user in the Dreva API. */
export class Service implements Remote {
  /** Tag of the answer with the hashes of the buckets. */
  #tag: string | null = null;
  #userId = "";
  #buckets = new Map<string, Bucket>();

  /** Loads the hashes of the buckets and then only the buckets that have changed. */
  async list(): Promise<Manifest> {
    const response = await request(
      "GET",
      "/notes",
      undefined,
      this.#tag ? { "if-none-match": this.#tag } : {},
    );
    if (response.status !== 304) {
      const { userId, buckets } = (await response.json()) as {
        userId: string;
        buckets: Record<string, string>;
      };
      if (userId !== this.#userId) {
        this.#buckets.clear();
      }
      this.#tag = null;
      for (const key of this.#buckets.keys()) {
        if (!(key in buckets)) {
          this.#buckets.delete(key);
        }
      }
      const keys = Object.keys(buckets).filter(
        (key) => this.#buckets.get(key)?.hash !== buckets[key],
      );
      if (keys.length > 0) {
        const answer = await request("POST", "/buckets", { keys });
        const changed: Record<string, Bucket | null> = await answer.json();
        for (const [key, bucket] of Object.entries(changed)) {
          if (bucket) {
            this.#buckets.set(key, bucket);
          } else {
            this.#buckets.delete(key);
          }
        }
      }
      this.#userId = userId;
      this.#tag = response.headers.get("etag");
    }
    return {
      userId: this.#userId,
      notes: [...this.#buckets.values()].flatMap(({ notes }) => notes),
    };
  }

  async contents(ids: string[]) {
    return (await request("POST", "/contents", { ids })).json();
  }

  async create(path: string, content: string) {
    return (await request("POST", "/notes", { path, content })).json();
  }

  async write(id: string, content: string, version: number) {
    const answer = await request("PUT", `/notes/${id}/content`, {
      content,
      version,
    });
    return (await answer.json()).version;
  }

  async relocate(id: string, path: string) {
    await request("PUT", `/notes/${id}/path`, { path });
  }

  async delete(id: string, version: number) {
    await request("DELETE", `/notes/${id}?version=${version}`);
  }
}
