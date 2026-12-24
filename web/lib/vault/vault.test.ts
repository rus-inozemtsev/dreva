/**
 * @see https://bun.sh/docs/test/writing
 */
import { beforeEach, describe, expect, test } from "bun:test";
import { clearFiles } from "@/lib/vault/database.testing";
import { BrowserStorage } from "@/lib/vault/browser-storage";
import { MemoryStorage } from "@/lib/vault/memory-storage.testing";
import type { Storage } from "@/lib/vault/storage";
import { Vault } from "@/lib/vault/vault";

const STORAGES: [string, () => Storage][] = [
  ["browser", () => new BrowserStorage()],
  ["memory", () => new MemoryStorage()],
];

for (const [name, open] of STORAGES) {
  describe(name, () => {
    let vault: Vault;
    let storage: Storage;
    const put = async (path: string, text: string) => {
      try {
        const { version } = await storage.readText(path);
        await storage.replace(path, text, version);
      } catch {
        await storage.create(path, text);
      }
      vault.invalidate();
    };
    const get = async (path: string) => (await storage.readText(path)).text;
    const fails = (action: Promise<unknown>, code: string) =>
      expect(action).rejects.toMatchObject({ code });

    beforeEach(async () => {
      await clearFiles();
      storage = open();
      vault = new Vault(storage);
    });

    test("renames a note, keeps the links to it and numbers a taken name", async () => {
      await put("New note 2.md", "Milk");
      await put("Milk.md", "taken");
      await put("Plan.md", "See [[New note 2]].");
      expect(await vault.rename("New note 2.md", "Milk")).toBe("Milk 2.md");
      expect(await get("Plan.md")).toBe("See [[Milk 2]].");
      expect(await vault.rename("Milk 2.md", "Milk")).toBe("Milk 2.md");
    });

    test("lists notes, tables and pictures", async () => {
      for (const path of ["b.md", "A.MD", "x/c.md", "x/p.PNG", "x/t.txt"]) {
        await put(path, "");
      }
      await put("x/T.base", "");
      const { notes, folders, pictures, tables } = await vault.list();
      expect(notes.map(({ id }) => id)).toEqual(["A.MD", "b.md", "x/c.md"]);
      expect(folders).toEqual([{ id: "x", parentId: null, name: "x" }]);
      expect(tables).toEqual([{ id: "x/T.base", folderId: "x", title: "T" }]);
      expect(pictures).toEqual(["x/p.PNG"]);
    });

    test("keeps line breaks and the byte order mark", async () => {
      await put("crlf.md", "\ufeffa\r\nb\r\n");
      const { content, version } = await vault.read("crlf.md");
      expect(content).toBe("\ufeffa\nb\n");
      await vault.write("crlf.md", "\ufeffa\nb\nc\n", version);
      expect(await get("crlf.md")).toBe("\ufeffa\r\nb\r\nc\r\n");
      await put("mixed.md", "a\r\nb\nc\rd");
      expect((await vault.read("mixed.md")).content).toBe("a\r\nb\nc\rd");
    });

    test("does not overwrite changes from outside", async () => {
      await put("a.md", "one");
      const { version } = await vault.read("a.md");
      await put("a.md", "outside");
      await fails(vault.write("a.md", "mine", version), "changed");
      expect(await get("a.md")).toBe("outside");
      await vault.remove("a.md");
      await fails(vault.write("a.md", "mine", version), "notFound");
      await vault.restore("a.md", "mine");
      await fails(vault.restore("a.md", "again"), "exists");
      expect(await get("a.md")).toBe("mine");
    });

    test("creates notes with free names", async () => {
      expect(await vault.create(null, "Лён", "a")).toBe("Лён.md");
      expect(await vault.create(null, "Лён", "b")).toBe("Лён 2.md");
      expect(await vault.create(null, "v1.5", "")).toBe("v1.5.md");
      expect(await vault.create(null, "v1.5", "")).toBe("v1.5 2.md");
      for (const title of ["", " a", ".a", "a/b", "a#b", "a:b"]) {
        await fails(vault.create(null, title, ""), "invalidName");
      }
      expect(await vault.createFolder(null, "x")).toBe("x");
      await fails(vault.createFolder(null, "x"), "exists");
      expect(await vault.create("x", "n", "")).toBe("x/n.md");
    });

    test("renames and updates links", async () => {
      await put("Old.md", "self [[Old]]");
      await put("x/a.md", "[[old|t]]\r\n`[[Old]]`\r\n");
      await put("x/b.md", "[[x/a]] [[a]]");
      await put("Taken.md", "");
      expect(await vault.countLinkUpdates("Old.md", "New.md")).toBe(2);
      await fails(vault.move("Old.md", "Taken.md", true), "exists");
      await vault.move("Old.md", "New.md", true);
      expect(await get("New.md")).toBe("self [[New]]");
      expect(await get("x/a.md")).toBe("[[New|t]]\r\n`[[Old]]`\r\n");
      await vault.move("x", "y", true);
      expect(await get("y/b.md")).toBe("[[y/a]] [[a]]");
      await vault.move("New.md", "new.md", false);
      const { notes, folders } = await vault.list();
      expect(notes.map(({ id }) => id)).toContain("new.md");
      expect(folders.map(({ id }) => id)).toEqual(["y"]);
    });

    test("searches and finds backlinks", async () => {
      await put("Лён.md", "Сіняя кветка");
      await put("x/Поле.md", "Тут расце [[лён]] і Кветка");
      const search = async (query: string) =>
        (await vault.search(query)).map(({ path }) => path);
      expect((await search("кветка")).sort()).toEqual(["x/Поле.md", "Лён.md"]);
      expect((await search("лён"))[0]).toBe("Лён.md");
      expect(await search("лён мак")).toEqual([]);
      expect(await vault.findBacklinks("Лён.md")).toEqual(["x/Поле.md"]);
      await put("x/Поле.md", "без спасылак");
      expect(await vault.findBacklinks("Лён.md")).toEqual([]);
    });

    test("keeps pictures", async () => {
      await vault.add("i/p.png", new Blob([new Uint8Array([1, 2, 255])]));
      const blob = await storage.readBlob("i/p.png");
      expect([...new Uint8Array(await blob.arrayBuffer())]).toEqual([
        1, 2, 255,
      ]);
      await fails(vault.read("i/p.png"), "notText");
      await vault.remove("i");
      expect((await storage.list()).files).toEqual([]);
    });
  });
}
