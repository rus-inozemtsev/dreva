/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/ready
 * @see https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
 */
import { loadParts } from "@/lib/lazy-parts";

/** Start of the path of the build files. */
const BUILD_FILES = "/_next/static/";

/** Waits until the service worker controls the page. */
async function waitForControl(): Promise<void> {
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    await new Promise((resolve) =>
      navigator.serviceWorker.addEventListener("controllerchange", resolve, {
        once: true,
      }),
    );
  }
}

/**
 * Loads every part of the page in advance, so that all of them open without a connection.
 *
 * - waits for the service worker that stores the build files
 * - loads the parts that the page has not needed yet
 * - requests again the files that were loaded before the service worker
 */
export async function prepareOffline(): Promise<void> {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  await waitForControl();
  await loadParts();
  const addresses = performance
    .getEntriesByType("resource")
    .map(({ name }) => name)
    .filter((name) => new URL(name).pathname.startsWith(BUILD_FILES));
  await Promise.all([...new Set(addresses)].map((address) => fetch(address)));
}
