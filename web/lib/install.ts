/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/display-mode
 */
import { createStore } from "@/lib/store";

/** Event with which the browser offers to install the app. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}

/** Way to install the app: a system window, or steps for the user in Safari. */
export type InstallWay = "prompt" | "phone" | "mac";

/** Event that opens the system window of the installation. */
const installEvent = createStore<InstallEvent | null>(null);

/** Way to install the app in this browser. It is null if there is none. */
export const installWay = createStore<InstallWay | null>(null);

/** Finds out how the user installs the app in Safari. */
function findSafariWay(): InstallWay | null {
  const { userAgent, maxTouchPoints } = navigator;
  const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
  if (isInstalled || !/Safari/.test(userAgent) || /Chrom|Edg/.test(userAgent)) {
    return null;
  }
  if (/iP(hone|ad|od)/.test(userAgent)) {
    return "phone";
  }
  if (!/Macintosh/.test(userAgent) || /Firefox/.test(userAgent)) {
    return null;
  }
  return maxTouchPoints > 0 ? "phone" : "mac";
}

/** Watches how the app can be installed. Returns a function that stops it. */
export function watchInstall(): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  installWay.set(findSafariWay());
  window.addEventListener(
    "beforeinstallprompt",
    (event) => {
      event.preventDefault();
      installEvent.set(event as InstallEvent);
      installWay.set("prompt");
    },
    { signal },
  );
  window.addEventListener("appinstalled", () => installWay.set(null), {
    signal,
  });
  return () => controller.abort();
}

/** Opens the system window of the installation. The browser allows it once for each event. */
export async function promptInstall(): Promise<void> {
  const event = installEvent.get();
  if (event) {
    installEvent.set(null);
    installWay.set(null);
    await event.prompt();
  }
}
