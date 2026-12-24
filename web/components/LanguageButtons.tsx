"use client";

import { account } from "@/lib/account";
import { languageCookie } from "@/lib/language-cookie";
import { LOCALES, type Locale } from "@/lib/locales";
import { saveOfflineLanguage } from "@/lib/service-worker";

/**
 * Changes the language of all products.
 *
 * - saves the language in the cookie and in the account
 * - saves it for the app without a connection
 * - opens the same address again
 */
async function changeLanguage(locale: Locale): Promise<void> {
  document.cookie = languageCookie(locale, window.location);
  await Promise.allSettled([
    saveOfflineLanguage(locale),
    account.get() &&
      fetch("/api/language", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ language: locale }),
      }),
  ]);
  window.location.reload();
}

/** Buttons that change the language of the working part. */
export function LanguageButtons({
  current,
  label,
}: {
  current: Locale;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-3">
      {(Object.keys(LOCALES) as Locale[]).map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => void changeLanguage(locale)}
          className="border-b pointer-coarse:min-h-touch pointer-coarse:px-2 border-transparent text-muted hover:text-foreground aria-pressed:border-foreground aria-pressed:text-foreground"
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
