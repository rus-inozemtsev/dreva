/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBKeyRange/bound_static
 */
import { ask, transact } from "@/lib/vault/database";

/** State of a note after its last synchronization. */
export interface SyncRecord {
  /** Identifier of the note on the server. */
  id: string;
  /** Path of the file. */
  path: string;
  /** Path on the server. */
  remotePath: string;
  /** Version on the server. */
  version: number;
  /** Hash of the text. */
  hash: string;
}

/** State of the synchronization of one storage. */
export interface SyncStore {
  /** Returns the user with whose account the notes are synchronized. */
  user(): Promise<string | null>;
  /** Forgets the previous synchronization and sets the user. */
  reset(user: string | null): Promise<void>;
  records(): Promise<SyncRecord[]>;
  save(record: SyncRecord): Promise<void>;
  remove(id: string): Promise<void>;
}

/** State of the synchronization in the memory. */
export class MemoryStore implements SyncStore {
  #user: string | null = null;
  #records = new Map<string, SyncRecord>();

  async user() {
    return this.#user;
  }

  async reset(user: string | null) {
    this.#user = user;
    this.#records.clear();
  }

  async records() {
    return [...this.#records.values()];
  }

  async save(record: SyncRecord) {
    this.#records.set(record.id, { ...record });
  }

  async remove(id: string) {
    this.#records.delete(id);
  }
}

/** State of the synchronization in the database of the browser. */
export class DatabaseStore implements SyncStore {
  /** Identifier of the place with notes. */
  #vault: string;

  constructor(vault: string) {
    this.#vault = vault;
  }

  /** Returns the range of the records of the place. */
  get #range(): IDBKeyRange {
    return IDBKeyRange.bound([this.#vault], [this.#vault, []]);
  }

  async user() {
    const vault = await transact(["vaults"], "readonly", (stores) =>
      ask(stores("vaults").get(this.#vault)),
    );
    return vault?.userId ?? null;
  }

  reset(user: string | null) {
    return transact(["vaults", "records"], "readwrite", async (stores) => {
      const vault = await ask(stores("vaults").get(this.#vault));
      await ask(
        stores("vaults").put({ ...vault, userId: user, syncedAt: null }),
      );
      await ask(stores("records").delete(this.#range));
    });
  }

  records(): Promise<SyncRecord[]> {
    return transact(["records"], "readonly", (stores) =>
      ask(stores("records").getAll(this.#range)),
    );
  }

  async save(record: SyncRecord) {
    await transact(["records"], "readwrite", (stores) =>
      ask(stores("records").put({ ...record, vault: this.#vault })),
    );
  }

  async remove(id: string) {
    await transact(["records"], "readwrite", (stores) =>
      ask(stores("records").delete([this.#vault, id])),
    );
  }
}
