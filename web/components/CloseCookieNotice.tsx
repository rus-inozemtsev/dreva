"use client";

import { closeCookieNotice } from "@/lib/cookie-notice";
import { PRIMARY_BUTTON } from "@/lib/styles";

/** Button that closes the cookie notice. */
export function CloseCookieNotice({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={closeCookieNotice}
      className={PRIMARY_BUTTON}
    >
      {label}
    </button>
  );
}
