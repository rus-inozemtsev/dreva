/**
 * @see https://github.com/dumbmatter/fakeIndexedDB#readme
 */
import "fake-indexeddb/auto";
import { transact } from "@/lib/vault/database";

/** Deletes all files of the browser storage. */
export function clearFiles(): Promise<void> {
  return transact(
    ["files", "contents", "folders"],
    "readwrite",
    async (store) => {
      store("files").clear();
      store("contents").clear();
      store("folders").clear();
    },
  );
}
