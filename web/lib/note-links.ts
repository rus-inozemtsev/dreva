/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#target
 */
import { createLinked } from "@/lib/note-actions";
import { findByLink, folderOf, resolveAddress } from "@/lib/paths";
import type { Contents } from "@/lib/types";
import { currentNotes, open } from "@/lib/workspace";

/** Address with a scheme. */
const EXTERNAL = /^[a-z][a-z\d+.-]*:/i;

/** Schemes of the addresses that open outside the app. */
const SAFE = /^(https?|mailto):/i;

/** Address on the web without a scheme. */
const WEB_NAME = /^www\./i;

/** Address of an electronic mail without a scheme. */
const MAIL = /^[^\s/@]+@[^\s/@]+$/;

/** Start of an address on the web. */
const WEB = /^https?:/i;

/** Link in a note: the name of a file or an address. */
export type LinkSource = { target: string } | { address: string };

/** Place to which a link leads. */
export type Destination =
  | { kind: "external"; address: string }
  | { kind: "note"; path: string }
  | { kind: "missing"; target: string };

/** Adds the scheme that an address in a text may omit. */
function completeAddress(address: string): string {
  if (WEB_NAME.test(address)) {
    return `https://${address}`;
  }
  return MAIL.test(address) && !EXTERNAL.test(address)
    ? `mailto:${address}`
    : address;
}

/** Finds where a link leads. Returns null for an address without a file. */
export function resolveLink(
  source: LinkSource,
  path: string,
  { notes }: Contents,
): Destination | null {
  const paths = notes.map(({ id }) => id);
  if ("target" in source) {
    const note = findByLink(paths, source.target);
    return note
      ? { kind: "note", path: note }
      : { kind: "missing", target: source.target };
  }
  const address = completeAddress(source.address);
  if (EXTERNAL.test(address)) {
    return SAFE.test(address) ? { kind: "external", address } : null;
  }
  const resolved = resolveAddress(path, address);
  return resolved !== null && paths.includes(resolved)
    ? { kind: "note", path: resolved }
    : null;
}

/** Opens the note of a link or creates it next to the current one. */
export function followLink(
  destination: Exclude<Destination, { kind: "external" }>,
  path: string,
): void {
  void (destination.kind === "note"
    ? open(destination.path)
    : createLinked(destination.target, folderOf(path)));
}

/** Opens an address outside the app. */
export function openExternal(address: string): void {
  const link = document.createElement("a");
  link.href = address;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

/** Loads the address of a picture. Returns null if there is no such picture. */
export async function loadPicture(
  source: LinkSource,
  path: string,
  { pictures }: Contents,
): Promise<string | null> {
  if ("address" in source && EXTERNAL.test(source.address)) {
    return WEB.test(source.address) ? source.address : null;
  }
  const file =
    "target" in source
      ? findByLink(pictures, source.target)
      : resolveAddress(path, source.address);
  return file ? currentNotes().files.pictureUrl(file) : null;
}
