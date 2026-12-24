/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import { COOKIE_NOTICE_SCRIPT } from "@/lib/cookie-notice";
import type { Locale } from "@/lib/locales";
import "@/app/globals.css";

const commissioner = localFont({
  variable: "--font-commissioner",
  src: "../fonts/commissioner.woff2",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
});

/** Properties of the document. */
interface DocumentProps {
  locale: Locale;
  children: ReactNode;
}

/**
 * HTML document in one language.
 *
 * - reads the state of the cookie notice before the first paint
 * - shows the page and the cookie notice
 */
export function Document({ locale, children }: DocumentProps) {
  return (
    <html
      lang={locale}
      data-product="dreva"
      className={`${commissioner.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: COOKIE_NOTICE_SCRIPT }} />
      </head>
      <body>
        {children}
        <CookieNotice locale={locale} />
      </body>
    </html>
  );
}
