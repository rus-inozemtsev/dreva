"use client";

import { closeCookieNotice } from "@/lib/visitor";

/** Button that closes the cookie notice. */
export function CloseCookieNotice({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={closeCookieNotice}
      className="ui-button ui-button-secondary ui-page-size"
    >
      {label}
    </button>
  );
}
