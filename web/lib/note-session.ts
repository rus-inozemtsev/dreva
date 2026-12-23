/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { ApiError, send } from "@/lib/api";
import type { Note } from "@/lib/types";

/** Pause in typing after which the content is saved, in milliseconds. */
const SAVE_DELAY = 600;

/** Pause before a failed save is repeated, in milliseconds. */
const RETRY_DELAY = 5000;

/** State of the content: saved, waiting to be saved, not saved because of an error, or changed elsewhere. */
type SaveState = "saved" | "saving" | "failed" | "conflict";

/** Data of an open note for the page. */
export interface NoteSnapshot {
  note: Note;
  /** Current text of the editor. */
  draft: string;
  state: SaveState;
  /** Number that grows when the text is replaced from outside the editor. */
  revision: number;
}

/** Unfinished work with notes by their identifiers. */
const pending = new Map<string, Promise<unknown>>();

/** Loads a note after all unfinished changes of it. */
export async function loadNote(id: string): Promise<Note> {
  await pending.get(id);
  return (await send<Note>("GET", `/api/notes/${id}`)).data;
}

/** Open note that saves its changes one after another. */
export class NoteSession {
  #snapshot: NoteSnapshot;
  #listeners = new Set<() => void>();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #queue: Promise<unknown> = Promise.resolve();

  constructor(note: Note) {
    this.#snapshot = {
      note,
      draft: note.content,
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
    return this.#snapshot.draft !== this.#snapshot.note.content;
  }

  /** Replaces the text and saves it after a pause. */
  edit(draft: string): void {
    if (draft === this.#snapshot.draft) {
      return;
    }
    const isBlocked = this.#snapshot.state === "conflict";
    this.#update({ draft, state: isBlocked ? "conflict" : "saving" });
    this.#schedule(SAVE_DELAY);
  }

  /** Saves the current text without a pause. */
  flush(): Promise<unknown> {
    clearTimeout(this.#timer);
    return this.#enqueue(() => this.#save());
  }

  /**
   * Changes the title or the folder.
   *
   * - saves the current text
   * - sends the change
   * - takes the new content if the change has updated the links in it
   */
  change(values: { title?: string; folderId?: string | null }): Promise<void> {
    clearTimeout(this.#timer);
    return this.#enqueue(async () => {
      await this.#save();
      const { data } = await send<Note>("PATCH", this.#path, values);
      const isUntouched = !this.isDirty;
      const hasNewContent = data.content !== this.#snapshot.note.content;
      if (isUntouched && hasNewContent) {
        this.#replace(data);
      } else {
        const { content, version } = this.#snapshot.note;
        this.#update({ note: { ...data, content, version } });
      }
    });
  }

  /** Resolves a conflict: saves the current text over the other one, or takes the other one. */
  resolve(keepsDraft: boolean): Promise<void> {
    return this.#enqueue(async () => {
      const { data } = await send<Note>("GET", this.#path);
      if (keepsDraft) {
        this.#update({ note: data, state: "saving" });
        await this.#save();
      } else {
        this.#replace(data);
      }
    });
  }

  /** Address of the note in the API. */
  get #path(): string {
    return `/api/notes/${this.#snapshot.note.id}`;
  }

  /** Changes the data and notifies the listeners. */
  #update(changes: Partial<NoteSnapshot>): void {
    this.#snapshot = { ...this.#snapshot, ...changes };
    for (const listener of this.#listeners) {
      listener();
    }
  }

  /** Takes a note from the service together with its content. */
  #replace(note: Note): void {
    this.#update({
      note,
      draft: note.content,
      state: "saved",
      revision: this.#snapshot.revision + 1,
    });
  }

  /** Plans a save. */
  #schedule(delay: number): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.flush(), delay);
  }

  /** Runs a task after all previous ones and registers it as unfinished work. */
  #enqueue<T>(task: () => Promise<T>): Promise<T> {
    const { id } = this.#snapshot.note;
    const result = this.#queue.then(task);
    const settled = result.then(
      () => undefined,
      () => undefined,
    );
    this.#queue = settled;
    pending.set(id, settled);
    void settled.then(() => {
      if (pending.get(id) === settled) {
        pending.delete(id);
      }
    });
    return result;
  }

  /**
   * Sends the current text to the service.
   *
   * - does nothing if the text is saved or there is a conflict
   * - repeats the save later after an error
   * - stops saving if the content was changed elsewhere
   */
  async #save(): Promise<void> {
    const { note, draft, state } = this.#snapshot;
    if (state === "conflict") {
      return;
    }
    if (!this.isDirty) {
      this.#update({ state: "saved" });
      return;
    }
    try {
      const { data } = await send<Note>("PATCH", this.#path, {
        content: draft,
        version: note.version,
      });
      this.#update({ note: data });
      this.#update({ state: this.isDirty ? "saving" : "saved" });
    } catch (error) {
      if (error instanceof ApiError && error.code === "note_changed") {
        this.#update({ state: "conflict" });
        return;
      }
      this.#update({ state: "failed" });
      if (!(error instanceof ApiError && error.code === "note_not_found")) {
        this.#schedule(RETRY_DELAY);
      }
    }
  }
}
