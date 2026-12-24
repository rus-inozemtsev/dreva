/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event
 */
import { type ErrorCode, codeOf } from "@/lib/app-error";
import type { NoteStore } from "@/lib/note-store";
import { updatePlace } from "@/lib/places";
import { createStore } from "@/lib/store";
import { Engine, type Report } from "@/lib/sync/engine";
import { type Remote, Service } from "@/lib/sync/remote";
import { DatabaseStore } from "@/lib/sync/store";
import type { Vault } from "@/lib/vault/vault";

/** Pause after a change before the synchronization, in milliseconds. */
const CHANGE_DELAY = 2000;

/** Pause between regular synchronizations, in milliseconds. */
const INTERVAL = 30_000;

/** Largest pause after repeated errors, in milliseconds. */
const MAX_INTERVAL = 300_000;

/** Errors after which only the user can continue the synchronization. */
const BLOCKING: ErrorCode[] = ["signedOut", "otherAccount"];

/** State of the synchronization. */
export type SyncStatus =
  | { state: "off" | "syncing" }
  | { state: "done"; report: Report }
  | { state: "failed"; error: ErrorCode };

/** State of the synchronization of the open storage. */
export const syncStatus = createStore<SyncStatus>({ state: "off" });

/** Time of the latest successful synchronization in milliseconds. */
export const syncedAt = createStore<number | null>(null);

/** Runs an action while no other tab synchronizes the same place. */
export async function withLock<T>(
  place: string,
  action: () => Promise<T>,
): Promise<T> {
  return navigator.locks
    ? await navigator.locks.request(`dreva-sync-${place}`, action)
    : action();
}

/** Regular synchronization of one place with the account. */
export class Syncer {
  #place: string;
  #vault: Vault;
  #notes: NoteStore;
  #store: DatabaseStore;
  #engine: Engine;
  #controller = new AbortController();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #failures = 0;
  /** Synchronization that runs now. */
  #running: Promise<void> | null = null;
  /** True if something has changed since the latest start. */
  #isChanged = false;

  constructor(
    place: string,
    vault: Vault,
    notes: NoteStore,
    remote: Remote = new Service(),
  ) {
    this.#place = place;
    this.#vault = vault;
    this.#notes = notes;
    this.#store = new DatabaseStore(place);
    this.#engine = new Engine(vault, this.#store, remote);
  }

  /**
   * Starts the synchronization.
   *
   * - runs at once, after changes and at regular intervals
   * - runs when the page becomes visible and when the connection returns
   */
  start(): void {
    const { signal } = this.#controller;
    const run = () => void this.run();
    window.addEventListener("online", run, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") {
          run();
        }
      },
      { signal },
    );
    signal.addEventListener(
      "abort",
      this.#vault.subscribe(() => {
        this.#isChanged = true;
        this.#schedule();
      }),
    );
    run();
  }

  /** Stops the synchronization and waits for the end of the current one. */
  async stop(): Promise<void> {
    this.#controller.abort();
    clearTimeout(this.#timer);
    await this.#running;
    syncStatus.set({ state: "off" });
  }

  /** Forgets the previous synchronization, so that the next one joins the notes and deletes nothing. */
  async reset(): Promise<void> {
    await this.#running;
    await this.#store.reset(null);
    await this.run();
  }

  /** Synchronizes the notes, or waits for the synchronization that runs now. */
  run(allowsDeletions = false): Promise<void> {
    this.#running ??= this.#run(allowsDeletions).finally(() => {
      this.#running = null;
      this.#schedule();
    });
    return this.#running;
  }

  /**
   * Runs one synchronization.
   *
   * - saves the open notes first
   * - shows the result or the error
   */
  async #run(allowsDeletions: boolean): Promise<void> {
    clearTimeout(this.#timer);
    this.#isChanged = false;
    syncStatus.set({ state: "syncing" });
    try {
      await this.#notes.saveAll();
      const report = await withLock(this.#place, () =>
        this.#engine.run(allowsDeletions),
      );
      this.#failures = 0;
      if (!report.deletions) {
        const time = Date.now();
        await updatePlace(this.#place, { syncedAt: time });
        syncedAt.set(time);
      }
      syncStatus.set({ state: "done", report });
    } catch (error) {
      const code = codeOf(error);
      if (code === "failed") {
        console.error("The synchronization has failed:", error);
      }
      this.#failures += 1;
      syncStatus.set({ state: "failed", error: code });
    }
  }

  /** Plans the next synchronization. A hidden page waits until the user returns. */
  #schedule(): void {
    clearTimeout(this.#timer);
    const status = syncStatus.get();
    const isBlocked =
      status.state === "failed" && BLOCKING.includes(status.error);
    if (this.#controller.signal.aborted || this.#running || isBlocked) {
      return;
    }
    const pause = Math.min(INTERVAL * 2 ** this.#failures, MAX_INTERVAL);
    const isSoon = this.#isChanged && this.#failures === 0;
    this.#timer = setTimeout(
      () => {
        if (this.#isChanged || document.visibilityState === "visible") {
          void this.run();
        }
      },
      isSoon ? CHANGE_DELAY : pause,
    );
  }
}
