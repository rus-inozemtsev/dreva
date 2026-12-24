/**
 * @see https://unterwaditzer.net/2016/sync-algorithm.html
 */
import { AppError, codeOf } from "@/lib/app-error";
import { fileName, isTable } from "@/lib/paths";
import {
  MAX_CONTENTS,
  MAX_LENGTH,
  type Remote,
  type RemoteContent,
  type RemoteNote,
} from "@/lib/sync/remote";
import type { SyncRecord, SyncStore } from "@/lib/sync/store";
import { splitExtension, stripExtension } from "@/lib/vault/links";
import type { StoredText } from "@/lib/vault/storage";
import { fold, hash } from "@/lib/vault/text";
import type { Vault } from "@/lib/vault/vault";

/** Largest number of deletions that need no confirmation. */
const FREE_DELETIONS = 5;

/** Largest number of passes in one synchronization. */
const MAX_PASSES = 4;

/** Largest length of a name in a path from the server, in bytes. */
const MAX_NAME_LENGTH = 240;

/** Mark in the name of a file that keeps the local text after a conflict. */
const CONFLICT_MARK = "(conflict)";

/** Numbers of the files and of the notes in the account whose deletion waits for a confirmation. */
interface Deletions {
  local: number;
  remote: number;
}

/** Result of a synchronization. */
export interface Report {
  /** Paths of the files that keep the local texts after conflicts. */
  conflicts: string[];
  /** Paths of the files that cannot be synchronized. */
  skipped: string[];
  /** Deletions that wait for a confirmation. While they exist, nothing is synchronized. */
  deletions: Deletions | null;
}

/** File of the storage. */
interface LocalFile {
  path: string;
  /** Hash of the text, or null if the text cannot be synchronized. */
  hash: string | null;
}

/** State of one pass. */
interface Pass {
  files: Map<string, LocalFile>;
  notes: Map<string, RemoteNote>;
  report: Report;
  /** True if something has changed during the pass and another pass is needed. */
  isUnsettled: boolean;
}

/** Returns the path of a file as the server keeps it. Only the paths of notes lose the extension. */
function toRemote(path: string): string {
  return stripExtension(path).normalize("NFC");
}

/** Shortens a name to the largest length. */
function shorten(name: string): string {
  const chars = [...name];
  const encoder = new TextEncoder();
  while (encoder.encode(chars.join("")).length > MAX_NAME_LENGTH) {
    chars.pop();
  }
  return chars.join("");
}

/** Converts a path from the server to a path without the extension that is safe for the file system. */
function toLocal(path: string): string {
  return path
    .split("/")
    .map((part) => {
      const name = part.replace(/\p{Cc}/gu, "");
      return shorten(!name.trim() || name.startsWith(".") ? `_${name}` : name);
    })
    .join("/");
}

/** Returns true if two paths without extensions lead to one place and have the same title. */
function isSamePlace(first: string, second: string): boolean {
  return (
    fold(first) === fold(second) &&
    fileName(first) === fileName(second).normalize("NFC")
  );
}

/** Divides a list into parts of a limited size. */
function chunk<T>(items: T[], size: number): T[][] {
  const parts: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    parts.push(items.slice(start, start + size));
  }
  return parts;
}

/**
 * Finds the current files of the records by the identifiers of the notes.
 *
 * - takes the file with the path of the record
 * - otherwise takes a new file with the same text and the same name
 * - otherwise takes the only new file with the same text
 */
async function findPlaces(
  records: SyncRecord[],
  files: Map<string, LocalFile>,
): Promise<Map<string, string>> {
  const places = new Map<string, string>();
  const known = new Set(records.map(({ path }) => path));
  const newFiles = new Map<string, string[]>();
  for (const { path, hash: version } of files.values()) {
    if (version && !known.has(path)) {
      newFiles.set(version, [...(newFiles.get(version) ?? []), path]);
    }
  }
  let missing: SyncRecord[] = [];
  for (const record of records) {
    if (files.has(record.path)) {
      places.set(record.id, record.path);
    } else {
      missing.push(record);
    }
  }
  const empty = await hash("");
  for (const needsName of [true, false]) {
    missing = missing.filter((record) => {
      const candidates = newFiles.get(record.hash) ?? [];
      const isOnly = candidates.length === 1 && record.hash !== empty;
      const position = needsName
        ? candidates.findIndex(
            (path) => fileName(path) === fileName(record.path),
          )
        : isOnly
          ? 0
          : -1;
      if (position === -1) {
        return true;
      }
      places.set(record.id, ...(candidates.splice(position, 1) as [string]));
      return false;
    });
  }
  return places;
}

/** Counts the files and the notes that a pass would delete. */
function countDeletions(
  records: SyncRecord[],
  places: Map<string, string>,
  { files, notes }: Pass,
): Deletions {
  const deletions = { local: 0, remote: 0 };
  for (const record of records) {
    const file = files.get(places.get(record.id) ?? "");
    const note = notes.get(record.id);
    if (file && !note && file.hash === record.hash) {
      deletions.local += 1;
    } else if (!file && note?.version === record.version) {
      deletions.remote += 1;
    }
  }
  return deletions;
}

/** Synchronization of one storage. */
export class Engine {
  #vault: Vault;
  #store: SyncStore;
  #remote: Remote;

  constructor(vault: Vault, store: SyncStore, remote: Remote) {
    this.#vault = vault;
    this.#store = store;
    this.#remote = remote;
  }

  /**
   * Makes the storage and the account equal.
   *
   * - fails if the storage was synchronized with another account
   * - repeats the pass while files or notes change during it
   * - stops before many deletions unless they are allowed
   */
  async run(allowsDeletions: boolean): Promise<Report> {
    const conflicts: string[] = [];
    for (let number = 1; ; number += 1) {
      const { report, isUnsettled } = await this.#runOnce(allowsDeletions);
      conflicts.push(...report.conflicts);
      if (!isUnsettled || number === MAX_PASSES) {
        return { ...report, conflicts };
      }
    }
  }

  /**
   * Runs one pass.
   *
   * - reads the list of the account and the files of the storage
   * - updates the notes that were synchronized before
   * - joins or sends the new files
   * - receives the new notes
   */
  async #runOnce(allowsDeletions: boolean): Promise<Pass> {
    const { userId, notes } = await this.#remote.list();
    const user = await this.#store.user();
    if (user === null) {
      await this.#store.reset(userId);
    } else if (user !== userId) {
      throw new AppError("otherAccount");
    }
    const pass: Pass = {
      files: await this.#scan(),
      notes: new Map(notes.map((note) => [note.id, note])),
      report: { conflicts: [], skipped: [], deletions: null },
      isUnsettled: false,
    };
    const records = await this.#store.records();
    const places = await findPlaces(records, pass.files);
    const deletions = countDeletions(records, places, pass);
    const count = Math.max(deletions.local, deletions.remote);
    if (
      !allowsDeletions &&
      count > FREE_DELETIONS &&
      count * 2 > records.length
    ) {
      pass.report.deletions = deletions;
      return pass;
    }

    const isChanged = ({ id, version }: SyncRecord) => {
      const note = pass.notes.get(id);
      return places.has(id) && note !== undefined && note.version !== version;
    };
    const takeFile = ({ id }: SyncRecord) => {
      const path = places.get(id) ?? "";
      const file = pass.files.get(path);
      pass.files.delete(path);
      return file;
    };
    const changed = records.filter(isChanged);
    const unchanged = records.filter((record) => !changed.includes(record));
    for (const part of chunk(changed, MAX_CONTENTS)) {
      const contents = await this.#fetch(part.map(({ id }) => id));
      for (const record of part) {
        await this.#update(
          pass,
          record,
          takeFile(record),
          contents.get(record.id),
        );
      }
    }
    for (const record of unchanged) {
      await this.#update(pass, record, takeFile(record), undefined);
    }
    await this.#joinFiles(pass);
    await this.#receiveNotes(pass);
    return pass;
  }

  /** Returns the files of the storage with their hashes in the order of their paths. */
  async #scan(): Promise<Map<string, LocalFile>> {
    const files = new Map<string, LocalFile>();
    const scanned = await this.#vault.scan();
    scanned.sort((a, b) => (a.path < b.path ? -1 : 1));
    for (const file of scanned) {
      const { path } = file;
      // The server would give a note with such a name the path of a table.
      const isAmbiguous = isTable(stripExtension(path)) && !isTable(path);
      let version: string | null = null;
      if (!isAmbiguous) {
        try {
          version = await this.#vault.versionOf(file);
        } catch (error) {
          if (codeOf(error) !== "notText") {
            throw error;
          }
        }
      }
      files.set(path, { path, hash: version });
    }
    return files;
  }

  /** Reads a text. Returns null if it has disappeared or the server cannot keep it. */
  async #read(path: string): Promise<StoredText | null> {
    try {
      const stored = await this.#vault.readExact(path);
      const { text } = stored;
      return text.includes("\0") || text.length > MAX_LENGTH ? null : stored;
    } catch (error) {
      const code = codeOf(error);
      if (code === "notFound" || code === "notText") {
        return null;
      }
      throw error;
    }
  }

  /** Loads the texts of notes from the server. */
  async #fetch(ids: string[]): Promise<Map<string, RemoteContent>> {
    const contents = await this.#remote.contents(ids);
    return new Map(contents.map((content) => [content.id, content]));
  }

  /**
   * Synchronizes a note that was synchronized before.
   *
   * - deletes the note or the file if the other one was deleted and this one has not changed
   * - forgets the record if the remaining one has changed, so that it is sent or received again
   * - otherwise synchronizes the text and then the path
   */
  async #update(
    pass: Pass,
    record: SyncRecord,
    file: LocalFile | undefined,
    content: RemoteContent | undefined,
  ): Promise<void> {
    const note = pass.notes.get(record.id);
    if (!file) {
      if (note?.version === record.version) {
        await this.#deleteNote(pass, note);
      }
      return this.#store.remove(record.id);
    }
    if (!note) {
      if (file.hash === record.hash) {
        await this.#deleteFile(pass, file, record.hash);
      } else {
        pass.files.set(file.path, file);
      }
      return this.#store.remove(record.id);
    }
    pass.notes.delete(record.id);
    if (file.hash === null) {
      pass.report.skipped.push(file.path);
      return;
    }
    const next =
      note.version === record.version
        ? await this.#send(pass, record, note, file)
        : await this.#receive(pass, record, file, content);
    if (next) {
      await this.#updatePath(pass, { ...next, path: file.path }, note);
    }
  }

  /** Deletes a note from the server if it has not changed there. */
  async #deleteNote(pass: Pass, { id, version }: RemoteNote): Promise<void> {
    try {
      await this.#remote.delete(id, version);
      pass.notes.delete(id);
    } catch (error) {
      if (codeOf(error) !== "changed") {
        throw error;
      }
      pass.isUnsettled = true;
    }
  }

  /** Deletes a file if it still has the synchronized text. */
  async #deleteFile(
    pass: Pass,
    { path }: LocalFile,
    version: string,
  ): Promise<void> {
    if ((await this.#read(path))?.version !== version) {
      pass.isUnsettled = true;
      return;
    }
    await this.#vault.remove(path);
    await this.#vault.removeEmptyFolders(path);
  }

  /** Sends a changed text. Returns the new record, or null if the note cannot be synchronized now. */
  async #send(
    pass: Pass,
    record: SyncRecord,
    note: RemoteNote,
    file: LocalFile,
  ): Promise<SyncRecord | null> {
    if (file.hash === record.hash) {
      return record;
    }
    const stored = await this.#read(file.path);
    if (!stored) {
      pass.report.skipped.push(file.path);
      return null;
    }
    try {
      const version = await this.#remote.write(
        note.id,
        stored.text,
        note.version,
      );
      return { ...record, version, hash: stored.version };
    } catch (error) {
      this.#refuse(pass, file.path, error);
      return null;
    }
  }

  /** Takes a changed text from the server. Returns the new record, or null if the file has changed meanwhile. */
  async #receive(
    pass: Pass,
    record: SyncRecord,
    file: LocalFile,
    content: RemoteContent | undefined,
  ): Promise<SyncRecord | null> {
    if (!content) {
      pass.isUnsettled = true;
      return null;
    }
    const isClean = file.hash === record.hash;
    if (!(await this.#accept(pass, file, isClean, content))) {
      return null;
    }
    return {
      ...record,
      version: content.version,
      hash: await hash(content.content),
    };
  }

  /** Handles a refusal of the server: plans another pass or skips the file. Throws any other error. */
  #refuse(pass: Pass, path: string, error: unknown): void {
    switch (codeOf(error)) {
      case "changed":
      case "exists":
        pass.isUnsettled = true;
        break;
      case "invalidName":
        pass.report.skipped.push(path);
        break;
      default:
        throw error;
    }
  }

  /** Synchronizes the path of a note. If both paths have changed, takes the path from the server. */
  async #updatePath(
    pass: Pass,
    record: SyncRecord,
    note: RemoteNote,
  ): Promise<void> {
    const isMovedRemotely = note.path !== record.remotePath;
    const wanted = toLocal(note.path);
    const current = toRemote(record.path);
    const next = { ...record, remotePath: note.path };
    await this.#store.save(record);
    if (isSamePlace(current, wanted)) {
      return this.#store.save(next);
    }
    if (isMovedRemotely) {
      const [, extension] = splitExtension(record.path);
      try {
        next.path = await this.#vault.relocate(
          record.path,
          isTable(wanted) ? wanted : `${wanted}${extension}`,
        );
      } catch (error) {
        console.error("Failed to move a note", error);
        pass.isUnsettled = true;
        return;
      }
      return this.#store.save(next);
    }
    try {
      await this.#remote.relocate(note.id, current);
      next.remotePath = current;
    } catch (error) {
      this.#refuse(pass, record.path, error);
    }
    return this.#store.save(next);
  }

  /**
   * Puts a text from the server into a file. Returns false if the file has changed meanwhile.
   *
   * - does nothing if the texts are equal
   * - keeps a local text that the server does not have in a new file
   */
  async #accept(
    pass: Pass,
    file: LocalFile,
    isClean: boolean,
    { content }: RemoteContent,
  ): Promise<boolean> {
    const version = file.hash ?? "";
    if ((await hash(content)) === version) {
      return true;
    }
    let copy: string | null = null;
    if (!isClean) {
      const stored = await this.#read(file.path);
      if (stored?.version !== version) {
        pass.isUnsettled = true;
        return false;
      }
      const [stem, extension] = splitExtension(file.path);
      copy = await this.#vault.place(
        `${stem} ${CONFLICT_MARK}${extension}`,
        stored.text,
      );
    }
    try {
      await this.#vault.replaceExact(file.path, content, version);
    } catch (error) {
      if (copy) {
        await this.#vault.remove(copy);
      }
      const code = codeOf(error);
      if (code !== "changed" && code !== "notFound") {
        throw error;
      }
      pass.isUnsettled = true;
      return false;
    }
    if (copy) {
      pass.report.conflicts.push(copy);
      pass.files.set(copy, { path: copy, hash: version });
    }
    return true;
  }

  /**
   * Synchronizes the files that have no records.
   *
   * - joins a file with a new note that has the same path
   * - sends the other files to the server
   */
  async #joinFiles(pass: Pass): Promise<void> {
    const byPlace = new Map<string, RemoteNote>();
    for (const note of pass.notes.values()) {
      byPlace.set(fold(toLocal(note.path)), note);
    }
    for (const [path, file] of pass.files) {
      pass.files.delete(path);
      const place = fold(stripExtension(path));
      const note = byPlace.get(place);
      if (note) {
        byPlace.delete(place);
        pass.notes.delete(note.id);
      }
      if (file.hash === null) {
        pass.report.skipped.push(path);
      } else if (note) {
        await this.#join(pass, file, note);
      } else {
        await this.#create(pass, path);
      }
    }
  }

  /** Joins a file with a note that has the same path. */
  async #join(pass: Pass, file: LocalFile, note: RemoteNote): Promise<void> {
    const content = (await this.#fetch([note.id])).get(note.id);
    if (!content) {
      pass.isUnsettled = true;
      return;
    }
    if (await this.#accept(pass, file, false, content)) {
      await this.#store.save({
        id: note.id,
        path: file.path,
        remotePath: note.path,
        version: content.version,
        hash: await hash(content.content),
      });
    }
  }

  /** Sends a new file to the server. */
  async #create(pass: Pass, path: string): Promise<void> {
    const stored = await this.#read(path);
    if (!stored) {
      pass.report.skipped.push(path);
      return;
    }
    const remotePath = toRemote(path);
    try {
      const { id, version } = await this.#remote.create(
        remotePath,
        stored.text,
      );
      await this.#store.save({
        id,
        path,
        remotePath,
        version,
        hash: stored.version,
      });
    } catch (error) {
      this.#refuse(pass, path, error);
    }
  }

  /** Creates files for the notes that are only on the server. */
  async #receiveNotes(pass: Pass): Promise<void> {
    const notes = [...pass.notes.values()].sort((a, b) =>
      `${a.path}\0${a.id}` < `${b.path}\0${b.id}` ? -1 : 1,
    );
    for (const part of chunk(notes, MAX_CONTENTS)) {
      const contents = await this.#fetch(part.map(({ id }) => id));
      for (const { id, path: remotePath } of part) {
        const content = contents.get(id);
        if (!content) {
          pass.isUnsettled = true;
          continue;
        }
        const path = await this.#vault.place(
          toLocal(remotePath),
          content.content,
        );
        await this.#store.save({
          id,
          path,
          remotePath,
          version: content.version,
          hash: await hash(content.content),
        });
      }
    }
  }
}
