/**
 * @see https://react.dev/reference/react/createContext
 * @see https://react.dev/reference/react/useContext
 */
import { createContext, useContext } from "react";
import { type ErrorCode, codeOf } from "@/lib/app-error";
import type { AppMessages } from "@/lib/app-messages";

/** Texts of the working part in the language of the page. */
export const TextsContext = createContext<AppMessages | null>(null);

/** Returns the texts of the working part. */
export function useTexts(): AppMessages {
  const texts = useContext(TextsContext);
  if (!texts) {
    throw new Error("The texts are available only inside TextsProvider");
  }
  return texts;
}

/** Returns the text of an error. */
export function errorText(texts: AppMessages, error: unknown): string {
  const code = codeOf(error);
  const names: Partial<Record<ErrorCode, string>> = {
    denied: texts.denied,
    exists: texts.exists,
    full: texts.full,
    invalidName: texts.invalidName,
    notFound: texts.notFound,
    notText: texts.notText,
    offline: texts.offline,
    otherAccount: texts.otherAccount,
    signedOut: texts.signedOutSync,
    unsaved: texts.unsaved,
  };
  return names[code] ?? texts.failed;
}
