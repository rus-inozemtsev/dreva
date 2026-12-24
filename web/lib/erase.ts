/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBFactory/deleteDatabase
 */
import { forgetAccount } from "@/lib/account";
import { closeStorage, openStorage, previousPlace } from "@/lib/open-storage";
import { browserPlace, createStorage } from "@/lib/places";
import { Engine } from "@/lib/sync/engine";
import { Service } from "@/lib/sync/remote";
import { DatabaseStore } from "@/lib/sync/store";
import { withLock } from "@/lib/sync/syncer";
import { APP_PATH, SIGN_IN_PATH } from "@/lib/locales";
import { eraseDatabase } from "@/lib/vault/database";
import { Vault } from "@/lib/vault/vault";
import { askUser, getTexts } from "@/lib/workspace";
import { COOKIE_NOTICE_KEY } from "@/lib/visitor";

/** Deletes everything that the product keeps in this browser, except the mark of the closed notice. */
async function eraseAll(): Promise<void> {
  await closeStorage();
  await eraseDatabase();
  const mark = localStorage.getItem(COOKIE_NOTICE_KEY);
  forgetAccount();
  localStorage.clear();
  if (mark) {
    localStorage.setItem(COOKIE_NOTICE_KEY, mark);
  }
}

/** Sends the notes of the browser to the account. Returns true if the account has everything. */
async function sendAll(): Promise<boolean> {
  const place = await browserPlace();
  const vault = new Vault(createStorage(place));
  const { pictures } = await vault.list();
  try {
    const engine = new Engine(
      vault,
      new DatabaseStore(place.id),
      new Service(),
    );
    const report = await withLock(place.id, () => engine.run(false));
    return (
      pictures.length + report.skipped.length === 0 && report.deletions === null
    );
  } catch {
    const { notes, tables, folders } = await vault.list();
    return [notes, tables, folders, pictures].every(({ length }) => !length);
  }
}

/** Ends the session on the server. A session that has already ended is not an error. */
async function endSession(): Promise<void> {
  const { ok, status } = await fetch("/api/sign-out", { method: "POST" });
  if (!ok && status !== 401) {
    throw new Error(`The sign-out ended with status ${status}`);
  }
}

/**
 * Ends the session and erases the data of this browser.
 *
 * - sends the notes to the account
 * - asks the user if something stays only in this browser
 * - opens the given page, or the notes again if the user cancels the action or it fails
 */
export async function signOut(page: string): Promise<void> {
  await closeStorage();
  const texts = getTexts();
  const isConfirmed =
    (await sendAll()) ||
    (await askUser({
      title: texts.unsentTitle,
      text: texts.unsentText,
      confirm: texts.signOut,
      isDangerous: true,
    }));
  if (!isConfirmed) {
    await openStorage(await previousPlace());
    return;
  }
  try {
    await endSession();
  } catch (error) {
    await openStorage(await previousPlace());
    throw error;
  }
  await eraseAll();
  window.location.assign(page);
}

/** Deletes the data of this browser after a confirmation and opens the working part again. */
export async function deleteData(): Promise<void> {
  const texts = getTexts();
  const isConfirmed = await askUser({
    title: texts.deleteTitle,
    text: texts.deleteText,
    confirm: texts.remove,
    isDangerous: true,
  });
  if (isConfirmed) {
    await eraseAll();
    window.location.replace(APP_PATH);
  }
}

/** Ends the session and opens the sign-in, so that the user chooses another account. The notes stay in this browser. */
export async function switchAccount(): Promise<void> {
  await endSession();
  forgetAccount();
  window.location.assign(SIGN_IN_PATH);
}
