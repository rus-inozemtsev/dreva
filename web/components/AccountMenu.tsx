/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { useActionState, useEffect, useRef } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { send } from "@/lib/api";
import { DOCS_URLS } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { ABOUT_PAGE, type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOOL_BUTTON } from "@/lib/styles";
import type { Account } from "@/lib/types";

/** Styles of a menu item. */
const ITEM =
  "block w-full rounded-control px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover pointer-coarse:py-2.5";

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
  accountUrl: string;
  /** Path of the page without the prefix of a language. */
  page?: string;
  /** Runs before the sign-out. */
  onSignOut?: () => Promise<unknown>;
}

/** Name of the signed-in user that opens a menu with the account page, the Mac app, the documentation, the page about the product, the sign-out and the languages. */
export function AccountMenu({
  locale,
  account,
  accountUrl,
  page,
  onSignOut,
}: AccountMenuProps) {
  const { docs, languages, workspace: texts } = messages[locale];
  const name = account.name?.trim() || account.email || texts.account;
  const ref = useRef<HTMLDetailsElement>(null);

  const [hasFailed, signOut, isPending] = useActionState(async () => {
    try {
      await onSignOut?.();
      await send("POST", "/api/sign-out");
      window.location.assign(localePath(locale));
      return false;
    } catch {
      return true;
    }
  }, false);

  useEffect(() => {
    const close = (event: Event) => {
      const isInside =
        event.type === "pointerdown" &&
        ref.current?.contains(event.target as Node);
      const isOtherKey =
        event instanceof KeyboardEvent && event.key !== "Escape";
      if (ref.current && !isInside && !isOtherKey) {
        ref.current.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative text-sm">
      <summary
        className={`max-w-56 list-none [&::-webkit-details-marker]:hidden ${TOOL_BUTTON}`}
      >
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-mark text-xs font-semibold text-background uppercase"
        >
          {name[0]}
        </span>
        <span className="truncate max-sm:sr-only">{name}</span>
      </summary>
      <div className="absolute right-0 z-20 mt-1 w-max min-w-48 rounded-panel border border-line bg-background p-1.5 shadow-lg">
        <a href={accountUrl} className={ITEM}>
          {texts.account}
        </a>
        <a href={DOWNLOAD_URL} className={ITEM}>
          {texts.download}
        </a>
        <a href={DOCS_URLS[locale]} className={ITEM}>
          {docs}
        </a>
        <a href={localePath(locale, ABOUT_PAGE)} className={ITEM}>
          {texts.about}
        </a>
        <form action={signOut}>
          <button type="submit" disabled={isPending} className={ITEM}>
            {texts.signOut}
          </button>
        </form>
        {hasFailed && (
          <p role="alert" className="max-w-48 px-3 py-1.5 text-danger">
            {texts.failed}
          </p>
        )}
        <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
          <LanguageSwitcher current={locale} label={languages} page={page} />
        </div>
      </div>
    </details>
  );
}
