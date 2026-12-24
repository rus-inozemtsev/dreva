"use client";

import { closeCookieNotice } from "@/lib/cookie-notice";
import { NOTICE_BUTTON } from "@/lib/styles";

/** Button that closes the cookie notice. */
export function CloseCookieNotice({ label }: { label: string }) {
  return (
    <button type="button" onClick={closeCookieNotice} className={NOTICE_BUTTON}>
      {label}
    </button>
  );
}
