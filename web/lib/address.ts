/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/History/pushState
 * @see https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment
 */
import { APP_PATH } from "@/lib/locales";

/** Start of the part of the address with the path of the open file. */
const PREFIX = "#/";

/** Returns the path of the file from the address of the page. */
export function readAddress(): string | null {
  const { hash } = window.location;
  if (!hash.startsWith(PREFIX)) {
    return null;
  }
  try {
    return (
      hash.slice(PREFIX.length).split("/").map(decodeURIComponent).join("/") ||
      null
    );
  } catch {
    return null;
  }
}

/** Writes the path of the open file into the address, which the browser does not send to the server. */
export function writeAddress(path: string | null, isNew: boolean): void {
  const hash = path
    ? `${PREFIX}${path.split("/").map(encodeURIComponent).join("/")}`
    : "";
  const address = `${APP_PATH}${hash}`;
  const { pathname, hash: current } = window.location;
  if (`${pathname}${current}` === address) {
    return;
  }
  if (isNew) {
    window.history.pushState(null, "", address);
  } else {
    window.history.replaceState(null, "", address);
  }
}
