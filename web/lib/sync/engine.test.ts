/**
 * @see https://bun.sh/docs/test/writing
 */
import { expect, test } from "bun:test";
import { AppError } from "@/lib/app-error";
import { Engine } from "@/lib/sync/engine";
import type { Remote } from "@/lib/sync/remote";
import { MemoryStore } from "@/lib/sync/store";
import { MemoryStorage } from "@/lib/vault/memory-storage.testing";
import { fold } from "@/lib/vault/text";
import { Vault } from "@/lib/vault/vault";

/** Server in memory. */
class Fake implements Remote {
  notes = new Map<string, { path: string; content: string; version: number }>();
  /** Number of requests after which the connection breaks. */
  budget: number | null = null;
  #count = 0;

  #spend() {
    if (this.budget === null) {
      return;
    }
    if (this.budget === 0) {
      throw new AppError("offline");
    }
    this.budget -= 1;
  }

  #checkFree(path: string, own?: string) {
    for (const [id, note] of this.notes) {
      if (id !== own && fold(note.path) === fold(path)) {
        throw new AppError("exists");
      }
    }
  }

  async list() {
    this.#spend();
    const notes = [...this.notes].map(([id, { path, version }]) => ({
      id,
      path,
      version,
    }));
    return { userId: "ann", notes };
  }

  async contents(ids: string[]) {
    this.#spend();
    return ids.flatMap((id) => {
      const note = this.notes.get(id);
      return note ? [{ id, ...note }] : [];
    });
  }

  async create(path: string, content: string) {
    this.#spend();
    this.#checkFree(path);
    this.#count += 1;
    const id = `n${this.#count}`;
    this.notes.set(id, { path, content, version: 1 });
    // The change is saved, but the answer may be lost.
    this.#spend();
    return { id, version: 1 };
  }

  async write(id: string, content: string, version: number) {
    this.#spend();
    const note = this.notes.get(id);
    if (note?.version !== version) {
      throw new AppError("changed");
    }
    note.content = content;
    note.version += 1;
    this.#spend();
    return note.version;
  }

  async relocate(id: string, path: string) {
    this.#spend();
    this.#checkFree(path, id);
    const note = this.notes.get(id);
    if (!note) {
      throw new AppError("changed");
    }
    note.path = path;
  }

  async delete(id: string, version: number) {
    this.#spend();
    const note = this.notes.get(id);
    if (note && note.version !== version) {
      throw new AppError("changed");
    }
    this.notes.delete(id);
  }
}

/** Browser with its own files. */
class Device {
  files = new MemoryStorage();
  store = new MemoryStore();
  vault = new Vault(this.files);

  sync(remote: Remote, allowsDeletions = false) {
    return new Engine(this.vault, this.store, remote).run(allowsDeletions);
  }
}

test("sends and receives changes", async () => {
  const [remote, a, b] = [new Fake(), new Device(), new Device()];
  a.files.put("x/Лён.md", "one\r\n");
  a.files.put("Два.md", "two");
  await a.sync(remote);
  await b.sync(remote);
  expect(b.files.texts()).toEqual(a.files.texts());

  b.files.put("x/Лён.md", "changed");
  await b.files.move("Два.md", "x/Тры.md");
  await b.sync(remote);
  await a.sync(remote);
  expect(a.files.texts()).toEqual({ "x/Лён.md": "changed", "x/Тры.md": "two" });
  expect(remote.notes.size).toBe(2);

  await a.files.remove("x/Лён.md");
  await a.sync(remote);
  await b.sync(remote);
  expect(b.files.texts()).toEqual({ "x/Тры.md": "two" });
});

test("keeps both texts after a conflict", async () => {
  const [remote, a, b] = [new Fake(), new Device(), new Device()];
  a.files.put("n.md", "base");
  await a.sync(remote);
  await b.sync(remote);
  a.files.put("n.md", "from a");
  b.files.put("n.md", "from b");
  a.files.put("t.base", "views: 1");
  b.files.put("t.base", "views: 2");
  await a.sync(remote);
  const { conflicts } = await b.sync(remote);
  expect(conflicts).toEqual(["n (conflict).md", "t (conflict).base"]);
  await a.sync(remote);
  const expected = {
    "n (conflict).md": "from b",
    "n.md": "from a",
    "t (conflict).base": "views: 2",
    "t.base": "views: 1",
  };
  expect(a.files.texts()).toEqual(expected);
  expect(b.files.texts()).toEqual(expected);
});

test("prefers a change to a deletion", async () => {
  const [remote, a, b] = [new Fake(), new Device(), new Device()];
  a.files.put("n.md", "base");
  a.files.put("m.md", "base m");
  await a.sync(remote);
  await b.sync(remote);
  await a.files.remove("n.md");
  a.files.put("m.md", "changed m");
  b.files.put("n.md", "changed n");
  await b.files.remove("m.md");
  await a.sync(remote);
  await b.sync(remote);
  await a.sync(remote);
  const expected = { "m.md": "changed m", "n.md": "changed n" };
  expect(a.files.texts()).toEqual(expected);
  expect(b.files.texts()).toEqual(expected);
});

test("joins places that already have files", async () => {
  const [remote, a, b] = [new Fake(), new Device(), new Device()];
  a.files.put("same.md", "same");
  a.files.put("n.md", "a");
  b.files.put("same.md", "same");
  b.files.put("n.md", "b");
  await a.sync(remote);
  await b.sync(remote);
  await a.sync(remote);
  expect(a.files.texts()).toEqual(b.files.texts());
  expect(a.files.files.size).toBe(3);
});

test("stops before many deletions", async () => {
  const [remote, a] = [new Fake(), new Device()];
  for (let number = 0; number < 10; number += 1) {
    a.files.put(`${number}.md`, String(number));
  }
  await a.sync(remote);
  for (let number = 0; number < 10; number += 1) {
    await a.files.remove(`${number}.md`);
  }
  const { deletions } = await a.sync(remote);
  expect(deletions?.remote).toBe(10);
  expect(remote.notes.size).toBe(10);
  await a.sync(remote, true);
  expect(remote.notes.size).toBe(0);

  a.files.put("n.md", "n");
  await a.store.reset("bob");
  await expect(a.sync(remote)).rejects.toMatchObject({ code: "otherAccount" });
});

test("keeps unsafe paths inside the storage", async () => {
  const [remote, a] = [new Fake(), new Device()];
  for (const path of ["../../out", ".hidden", "a//b", "..", "ok/\u0007"]) {
    await remote.create(path, path);
  }
  await a.sync(remote);
  const before = a.files.texts();
  expect(Object.keys(before)).toHaveLength(5);
  await a.sync(remote);
  expect(a.files.texts()).toEqual(before);
});

test("skips files that the server cannot keep", async () => {
  const [remote, a] = [new Fake(), new Device()];
  a.files.put("n.md", "good");
  await a.sync(remote);
  a.files.put("n.md", new Blob([new Uint8Array([0xff, 0xfe])]));
  a.files.put("zero.md", "a\0b");
  a.files.put("table.base.md", "text");
  const { skipped } = await a.sync(remote);
  expect(skipped).toEqual(["n.md", "table.base.md", "zero.md"]);
  expect(remote.notes.size).toBe(1);
});

/**
 * Runs random changes in several browsers and checks that no text disappears.
 *
 * - each change adds a unique mark to a text
 * - only the user removes marks, by deleting a file
 * - connections break at random moments
 */
test("never loses text and converges", async () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    let state = Math.imul(seed, 0x9e3779b9) >>> 0;
    const random = (limit: number) => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) % limit;
    };
    const remote = new Fake();
    const devices = [new Device(), new Device(), new Device()];
    let marks: string[] = [];
    for (let step = 0; step < 60; step += 1) {
      const device = devices[random(3)];
      const texts = device.files.texts() as Record<string, string>;
      const paths = Object.keys(texts);
      const path = paths[random(paths.length || 1)];
      const newPath = `${["", "a/", "a/b/", "C/"][random(4)]}${random(6)}.md`;
      const mark = `<${step}>`;
      const action = random(9);
      if (action < 2) {
        if (!device.files.has(newPath)) {
          device.files.put(newPath, mark);
          marks.push(mark);
        }
      } else if (action < 4 && path) {
        device.files.put(path, texts[path] + mark);
        marks.push(mark);
      } else if (action === 4 && path) {
        marks = marks.filter((item) => !texts[path].includes(item));
        await device.files.remove(path);
      } else if (action === 5 && path) {
        if (!device.files.has(newPath)) {
          await device.files.move(path, newPath);
        }
      } else if (action === 6) {
        remote.budget = random(8);
        await device.sync(remote, true).catch(() => undefined);
        remote.budget = null;
      } else {
        await device.sync(remote, true);
      }
    }
    for (let round = 0; round < 6; round += 1) {
      for (const device of devices) {
        await device.sync(remote, true);
      }
    }
    const contents = devices.map(({ files }) =>
      Object.values(files.texts()).sort(),
    );
    for (const mark of marks) {
      expect(contents[0].join(), `seed ${seed}`).toContain(mark);
    }
    expect(contents[1]).toEqual(contents[0]);
    expect(contents[2]).toEqual(contents[0]);
    expect(remote.notes.size).toBe(contents[0].length);
  }
});
