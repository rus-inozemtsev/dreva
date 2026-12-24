/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/File/webkitRelativePath
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
 */
import { codeOf } from "@/lib/app-error";
import { currentStorage } from "@/lib/open-storage";
import { fileName, isTable, joinPath } from "@/lib/paths";
import { finishRemoval } from "@/lib/removal";
import { notice, selectedFolder } from "@/lib/state";
import { isNote } from "@/lib/vault/links";
import type { Vault } from "@/lib/vault/vault";
import { isPicture } from "@/lib/vault/vault";
import { getTexts, refresh } from "@/lib/workspace";
import { createZip } from "@/lib/zip";

/** Time after which the address of a downloaded file is released, in milliseconds. */
const RELEASE_DELAY = 60_000;

/** Offers the user to save a file. */
function download(name: string, content: Blob): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(content);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), RELEASE_DELAY);
}

/** Downloads one file of the open storage. */
export async function downloadFile(path: string): Promise<void> {
  const { vault, notes } = currentStorage();
  await notes.saveAll();
  download(fileName(path), await vault.storage.readBlob(path));
}

/**
 * Downloads all files of the open storage in one archive.
 *
 * - saves the open notes first
 * - keeps the folders and the times of the changes
 */
export async function exportAll(): Promise<void> {
  const { vault, notes } = currentStorage();
  await finishRemoval();
  await notes.saveAll();
  const { storage } = vault;
  const { files } = await storage.list();
  const contents = await Promise.all(
    files.map(async ({ path, modified }) => ({
      path,
      modified,
      content: await storage.readBlob(path),
    })),
  );
  const day = new Date().toLocaleDateString("sv");
  download(`Dreva ${day}.zip`, await createZip(contents));
}

/** Returns the path of a chosen file. A file of a chosen folder keeps its subfolders. */
function importPath(file: File): string {
  const path = file.webkitRelativePath.split("/").slice(1).join("/");
  return joinPath(selectedFolder.get(), path || file.name).normalize("NFC");
}

/** Adds a file to the storage. Returns false if the storage does not keep such files. */
async function importFile(vault: Vault, file: File): Promise<boolean> {
  const path = importPath(file);
  if (path.split("/").some((name) => name.startsWith("."))) {
    return false;
  }
  if (isPicture(path)) {
    try {
      await vault.add(path, file);
    } catch (error) {
      if (codeOf(error) !== "exists") {
        throw error;
      }
      return false;
    }
    return true;
  }
  if (!isNote(path) && !isTable(path)) {
    return false;
  }
  const text = await file.text();
  const known = await vault.readExact(path).catch(() => null);
  if (known?.text !== text) {
    await vault.place(path, text);
  }
  return true;
}

/**
 * Adds chosen notes, tables and pictures to the open storage.
 *
 * - keeps the existing files and adds a number to a taken name
 * - skips hidden files and files of other kinds
 * - shows the number of the added and of the skipped files
 */
export async function importFiles(files: File[]): Promise<void> {
  const { vault } = currentStorage();
  let added = 0;
  try {
    for (const file of files) {
      added += Number(await importFile(vault, file));
    }
  } finally {
    await refresh();
  }
  const { imported, notImported } = getTexts();
  const skipped = files.length - added;
  notice.set({
    text: `${imported} ${added}.${skipped > 0 ? ` ${notImported} ${skipped}.` : ""}`,
  });
}
