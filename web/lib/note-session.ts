/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { codeOf } from "@/lib/app-error";
import type { Vault } from "@/lib/vault/vault";

/** Pause in typing after which the text is saved, in milliseconds. */
const SAVE_DELAY = 400;

/** Pause before a failed save is repeated, in milliseconds. */
const RETRY_DELAY = 5000;

/** Text of a file with the hash of the file. */
interface NoteFile {
  content: string;
  version: string;
}

/** State of the text: saved, waiting to be saved, not saved because of an error, changed by another app, or without a file. */
type SaveState = "saved" | "saving" | "failed" | "conflict" | "missing";

/** Way to resolve a conflict with a change of another app. */
export type Resolution = "mine" | "other" | "both";

/** Function that runs an operation with files after all previous ones. */
type Enqueue = <T>(task: () => Promise<T>) => Promise<T>;

/** Data of an open note for the window. */
export interface NoteSnapshot {
  path: string;
  /** Last known contents of the file. */
  file: NoteFile;
  /** Current text of the editor. */
  draft: string;
  state: SaveState;
  /** Number that grows when the text is replaced from outside the editor. */
  revision: number;
}

/** Number of the notes that have been opened. */
let openedCount = 0;

/** Open note that saves its text to the file. */
export class NoteSession {
  /** Number that stays the same when the file moves. */
  readonly id: number;
  #vault: Vault;
  #enqueue: Enqueue;
  #snapshot: NoteSnapshot;
  #listeners = new Set<() => void>();
  #wasEdited = false;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(vault: Vault, enqueue: Enqueue, path: string, file: NoteFile) {
    this.#vault = vault;
    this.#enqueue = enqueue;
    openedCount += 1;
    this.id = openedCount;
    this.#snapshot = {
      path,
      file,
      draft: file.content,
      state: "saved",
      revision: 0,
    };
  }

  /** Adds a listener of changes and returns a function that removes it. */
  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Returns the current data. */
  getSnapshot = (): NoteSnapshot => this.#snapshot;

  /** Returns true if the current text is not saved. */
  get isDirty(): boolean {
    return this.#snapshot.draft !== this.#snapshot.file.content;
  }

  /** Returns true if the user has changed the text since the note was opened. */
  get wasEdited(): boolean {
    return this.#wasEdited;
  }

  /** Replaces the text and saves it after a pause. */
  edit(draft: string): void {
    if (draft === this.#snapshot.draft) {
      return;
    }
    this.#wasEdited = true;
    const { state } = this.#snapshot;
    const isBlocked = state === "conflict" || state === "missing";
    this.update({ draft, state: isBlocked ? state : "saving" });
    this.#schedule(SAVE_DELAY);
  }

  /** Changes the data and notifies the listeners. */
  update(changes: Partial<NoteSnapshot>): void {
    this.#snapshot = { ...this.#snapshot, ...changes };
    for (const listener of this.#listeners) {
      listener();
    }
  }

  /**
   * Saves the current text to the file. Runs inside the queue.
   *
   * - does nothing if the text is saved or waits for a decision of the user
   * - compares the file with the text if another app has changed it
   * - repeats the save later after an error
   */
  async save(): Promise<void> {
    clearTimeout(this.#timer);
    const { path, file, draft, state } = this.#snapshot;
    if (state === "conflict" || state === "missing") {
      return;
    }
    if (!this.isDirty) {
      this.update({ state: "saved" });
      return;
    }
    try {
      const version = await this.#vault.write(path, draft, file.version);
      this.update({ file: { content: draft, version } });
      this.update({ state: this.isDirty ? "saving" : "saved" });
    } catch (error) {
      const code = codeOf(error);
      if (code === "changed" || code === "notFound") {
        await this.check();
        return;
      }
      this.update({ state: "failed" });
      this.#schedule(RETRY_DELAY);
    }
  }

  /**
   * Compares the file with the last known contents. Runs inside the queue.
   *
   * - takes the new contents if the text has no unsaved changes
   * - reports a conflict if both the file and the text have changed
   * - reports a missing file
   */
  async check(): Promise<void> {
    let file: NoteFile;
    try {
      file = await this.#vault.read(this.#snapshot.path);
    } catch (error) {
      if (codeOf(error) === "notFound") {
        this.update({ state: "missing" });
      }
      return;
    }
    const { state, draft } = this.#snapshot;
    const isKnown = file.version === this.#snapshot.file.version;
    if (isKnown && state !== "missing" && state !== "conflict") {
      return;
    }
    if (isKnown || file.content === draft) {
      this.update({ file, state: "saved" });
      if (this.isDirty) {
        this.update({ state: "saving" });
        this.#schedule(SAVE_DELAY);
      }
    } else if (this.isDirty) {
      this.update({ state: "conflict" });
    } else {
      this.#replace(file);
    }
  }

  /**
   * Resolves a conflict or creates a missing file again.
   *
   * - "mine" writes the current text over the file
   * - "other" takes the contents of the file
   * - "both" saves the current text as a new note and takes the contents of the file
   */
  resolve(resolution: Resolution): Promise<void> {
    return this.#enqueue(async () => {
      const { path, draft, state } = this.#snapshot;
      if (state === "missing") {
        const version = await this.#vault.restore(path, draft);
        this.update({ file: { content: draft, version }, state: "saving" });
        await this.save();
        return;
      }
      const file = await this.#vault.read(path);
      if (resolution === "mine") {
        this.update({ file, state: "saving" });
        await this.save();
        return;
      }
      if (resolution === "both") {
        await this.#vault.duplicate(path, this.#snapshot.draft);
      }
      this.#replace(file);
    });
  }

  /** Stops the planned save. */
  stop(): void {
    clearTimeout(this.#timer);
  }

  /** Takes the contents of the file as the current text. */
  #replace(file: NoteFile): void {
    this.update({
      file,
      draft: file.content,
      state: "saved",
      revision: this.#snapshot.revision + 1,
    });
  }

  /** Plans a save. */
  #schedule(delay: number): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(
      () => void this.#enqueue(() => this.save()),
      delay,
    );
  }
}
