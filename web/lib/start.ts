/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event
 */
import { ACCOUNT_KEY, account, recognize, type Visitor } from "@/lib/account";
import { runAction } from "@/lib/actions";
import { readAddress, writeAddress } from "@/lib/address";
import type { AppMessages } from "@/lib/app-messages";
import { restoreFolders } from "@/lib/open-folders";
import { CREATE_PARAMETER } from "@/lib/locales";
import { openStorage, previousPlace } from "@/lib/open-storage";
import { openFile, stage } from "@/lib/state";
import { addWebActions } from "@/lib/web-actions";
import {
  currentNotes,
  open,
  refresh,
  rememberedFile,
  setTexts,
  showError,
} from "@/lib/workspace";

/** Screens on which the list and the open file are next to each other. */
const WIDE_SCREEN = "(width >= 48rem)";

/** Opens the file from the address. On a wide screen opens the file of the previous visit. */
async function openFirst(): Promise<void> {
  const isWide = window.matchMedia(WIDE_SCREEN).matches;
  const path = readAddress() ?? (isWide ? rememberedFile() : null);
  const { notes, tables } = await currentNotes().files.list();
  if (path && [...notes, ...tables].some(({ id }) => id === path)) {
    await open(path, false);
  }
}

/**
 * Opens the storage of the previous visit.
 *
 * - recognizes the account
 * - asks the browser to keep the data of a signed-in user
 * - opens the first file, or creates a note if the address asks for it
 */
async function openFirstPlace(visitor: Visitor): Promise<void> {
  recognize(visitor);
  restoreFolders();
  if (account.get()) {
    void navigator.storage?.persist?.();
  }
  await openStorage(await previousPlace());
  if (stage.get() !== "ready") {
    return;
  }
  if (new URLSearchParams(window.location.search).has(CREATE_PARAMETER)) {
    runAction("createNote");
  } else {
    await openFirst();
  }
}

/** Opens a storage and its first file. */
export async function switchPlace(
  ...[place]: Parameters<typeof openStorage>
): Promise<void> {
  await openStorage(place);
  if (stage.get() === "ready") {
    writeAddress(null, false);
    await openFirst();
  }
}

/**
 * Starts the work with the notes of this device.
 *
 * - opens the storage of the previous visit
 * - follows the address, the files and the sign-out in another tab
 * - saves the notes when the user leaves the page
 * - returns a function that stops the work
 */
export function startWork(visitor: Visitor, texts: AppMessages): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  setTexts(texts);
  addWebActions(texts);
  openFirstPlace(visitor).catch((error) => {
    console.error("Failed to open the notes:", error);
    if (stage.get() === "loading") {
      stage.set("unsupported");
    }
  });
  const isReady = () => stage.get() === "ready";
  window.addEventListener(
    "popstate",
    () => {
      const path = readAddress();
      if (isReady() && path !== (openFile.get()?.path ?? null)) {
        void open(path, false);
      }
    },
    { signal },
  );
  window.addEventListener(
    "focus",
    () => {
      if (isReady()) {
        refresh().catch(showError);
      }
    },
    { signal },
  );
  window.addEventListener(
    "storage",
    ({ key, newValue }) => {
      if (key === null || (key === ACCOUNT_KEY && newValue === null)) {
        window.location.reload();
      }
    },
    { signal },
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (isReady() && document.visibilityState === "hidden") {
        void currentNotes().saveAll();
      }
    },
    { signal },
  );
  window.addEventListener(
    "beforeunload",
    (event) => {
      if (isReady() && currentNotes().isDirty) {
        void currentNotes().saveAll();
        event.preventDefault();
      }
    },
    { signal },
  );
  return () => controller.abort();
}
