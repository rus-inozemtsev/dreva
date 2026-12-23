/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import { Kurale, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import { COOKIE_NOTICE_SCRIPT } from "@/lib/cookie-notice";
import type { Locale } from "@/lib/locales";
import "@/app/globals.css";

const kurale = Kurale({
  variable: "--font-kurale",
  weight: "400",
  subsets: ["cyrillic", "latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["cyrillic", "latin"],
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
      className={`${kurale.variable} ${manrope.variable} antialiased`}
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
