/**
 * @see https://bun.com/docs/test/writing-tests
 * @see https://bun.com/docs/runtime/shell
 */
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { $ } from "bun";
import { createZip } from "@/lib/zip";

test("an archive opens in the system program", async () => {
  const folder = await mkdtemp(join(tmpdir(), "dreva-zip-"));
  try {
    const modified = new Date(2026, 0, 31, 12, 30, 10).getTime();
    const zip = await createZip([
      { path: "Дрэва/лісце.md", content: new Blob(["шэпт"]), modified },
      { path: "empty.md", content: new Blob([]), modified },
    ]);
    const archive = join(folder, "notes.zip");
    await Bun.write(archive, zip);
    await $`unzip -tq ${archive}`.quiet();
    const text = await $`unzip -p ${archive}`.text();
    expect(text).toBe("шэпт");
    expect(
      Buffer.from(await zip.arrayBuffer()).includes("Дрэва/лісце.md"),
    ).toBe(true);
  } finally {
    await rm(folder, { recursive: true });
  }
});
