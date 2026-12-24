/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
 * @see https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/TextDecoder
 */
import { AppError } from "@/lib/app-error";

/** Converts a text to the form in which paths, names and words are compared. */
export function fold(text: string): string {
  return text.normalize("NFC").toLowerCase();
}

/** Returns the hash of a text. */
export async function hash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** Decodes a UTF-8 text with its byte order mark. Fails if the bytes are not valid. */
export function decode(bytes: BufferSource): string {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch (error) {
    throw new AppError("notText", { cause: error });
  }
}

/** Returns true if all line breaks of a text are CRLF. */
export function isCrlf(text: string): boolean {
  return text.includes("\r\n") && !/\r(?!\n)|(?<!\r)\n/.test(text);
}
