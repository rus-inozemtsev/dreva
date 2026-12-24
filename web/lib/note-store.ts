import { AppError } from "@/lib/app-error";
import type { NoteFiles } from "@/lib/note-files";
import { NoteSession } from "@/lib/note-session";
import { isInside, movedPath } from "@/lib/paths";

/** Open notes of one storage. */
export class NoteStore {
  readonly files: NoteFiles;
  /** Notes that are open or have unsaved text, by their paths. */
  #sessions = new Map<string, NoteSession>();
  /** End of the latest operation with files. */
  #queue: Promise<unknown> = Promise.resolve();

  constructor(files: NoteFiles) {
    this.files = files;
  }

  /** Runs an operation with files after all previous ones. */
  #enqueue = <T>(task: () => Promise<T>): Promise<T> => {
    const result = this.#queue.then(task);
    this.#queue = result.catch(() => undefined);
    return result;
  };

  /** Opens a note. Returns the same session if the note is open or has unsaved text. */
  open(path: string): Promise<NoteSession> {
    return this.#enqueue(async () => {
      const opened = this.#sessions.get(path);
      if (opened) {
        return opened;
      }
      const file = await this.files.read(path);
      const session = new NoteSession(this.files, this.#enqueue, path, file);
      this.#sessions.set(path, session);
      return session;
    });
  }

  /** Saves a note and forgets it if its text is saved. */
  close(session: NoteSession): Promise<void> {
    return this.#enqueue(async () => {
      await session.save();
      if (!session.isDirty) {
        session.stop();
        this.#forget(session);
      }
    });
  }

  /** Removes a note from the open ones if its path does not belong to another session. */
  #forget(session: NoteSession): void {
    const { path } = session.getSnapshot();
    if (this.#sessions.get(path) === session) {
      this.#sessions.delete(path);
    }
  }

  /** Returns true if a note has a text that is not saved. */
  get isDirty(): boolean {
    return [...this.#sessions.values()].some(({ isDirty }) => isDirty);
  }

  /** Saves all notes and returns the paths of those that could not be saved. */
  saveAll(): Promise<string[]> {
    return this.#enqueue(async () => {
      for (const session of this.#sessions.values()) {
        await session.save();
      }
      return [...this.#sessions.values()]
        .filter(({ isDirty }) => isDirty)
        .map((session) => session.getSnapshot().path);
    });
  }

  /** Compares all open notes with their files. */
  checkAll(): Promise<void> {
    return this.#enqueue(async () => {
      for (const session of this.#sessions.values()) {
        await session.check();
      }
    });
  }

  /** Forgets all notes. */
  forgetAll(): void {
    for (const session of this.#sessions.values()) {
      session.stop();
    }
    this.#sessions.clear();
  }

  /** Runs an operation after which the files are not available and forgets all notes. If it fails, the notes stay. */
  release(task: () => Promise<void>): Promise<void> {
    return this.#enqueue(async () => {
      await task();
      this.forgetAll();
    });
  }

  /** Saves the notes inside an item. Fails if one of them cannot be saved. */
  async #saveInside(path: string): Promise<NoteSession[]> {
    const inside = [...this.#sessions.values()].filter((session) =>
      isInside(session.getSnapshot().path, path),
    );
    for (const session of inside) {
      await session.save();
      if (session.isDirty) {
        throw new AppError("unsaved");
      }
    }
    return inside;
  }

  /**
   * Renames or moves a note or a folder.
   *
   * - saves all notes, because the links in them can change
   * - moves the item and updates the links if it is asked to
   * - gives the open notes their new paths and contents
   */
  move(from: string, to: string, updatesLinks: boolean): Promise<void> {
    return this.#enqueue(async () => {
      for (const session of this.#sessions.values()) {
        await session.save();
      }
      const inside = await this.#saveInside(from);
      await this.files.move(from, to, updatesLinks);
      for (const session of inside) {
        const { path } = session.getSnapshot();
        this.#sessions.delete(path);
        const next = movedPath(path, from, to);
        this.#sessions.set(next, session);
        session.update({ path: next });
      }
      for (const session of this.#sessions.values()) {
        await session.check();
      }
    });
  }

  /**
   * Gives an open note another title and updates the links to it.
   *
   * - saves all notes, because the links in them can change
   * - returns null if the note cannot be saved
   * - moves the file and keeps the text that is typed during the move
   * - gives the new path also to the session that has opened the file again and returns the path
   */
  rename(session: NoteSession, title: string): Promise<string | null> {
    return this.#enqueue(async () => {
      for (const item of this.#sessions.values()) {
        await item.save();
      }
      const { path, state } = session.getSnapshot();
      if (state !== "saved" && state !== "saving") {
        return null;
      }
      const next = await this.files.rename(path, title);
      const opened = this.#sessions.get(path);
      if (opened) {
        this.#sessions.delete(path);
        this.#sessions.set(next, opened);
        opened.update({ path: next });
      }
      session.update({ path: next });
      for (const item of this.#sessions.values()) {
        await item.check();
      }
      return next;
    });
  }

  /** Deletes a note or a folder and forgets the notes inside it. */
  remove(path: string): Promise<void> {
    return this.#enqueue(async () => {
      const inside = await this.#saveInside(path);
      await this.files.remove(path);
      for (const session of inside) {
        session.stop();
        this.#forget(session);
      }
    });
  }
}
