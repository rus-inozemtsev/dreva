/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { DOCS_URLS } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { LEGAL_SLUGS, legal, legalPath } from "@/lib/legal";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Address of the GitHub account. */
const GITHUB_URL = "https://github.com/rus-inozemtsev";

/** Year of the first release. */
const START_YEAR = 2026;

/** Styles of a footer link. */
const LINK =
  "border-b border-foreground/25 outline-none hover:border-foreground hover:text-foreground focus-visible:border-foreground focus-visible:text-foreground";

/**
 * Footer of the website in one language.
 *
 * - shows the short title of the product with a link to the home page
 * - shows links to the documentation, to the Mac app, to the legal pages and to the GitHub account
 * - shows the years of the product
 */
export function Footer({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();
  return (
    <footer className="flex flex-col gap-6 text-base text-muted lg:text-sm lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-4">
      <p>
        <Link href={localePath(locale)} className={LINK}>
          {messages[locale].shortTitle}
        </Link>
      </p>
      <div className="flex flex-col gap-6 whitespace-nowrap lg:flex-row lg:gap-4">
        <nav className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:gap-x-5 lg:gap-4">
          <a href={DOCS_URLS[locale]} className={LINK}>
            {messages[locale].docs}
          </a>
          <a href={DOWNLOAD_URL} className={`hidden sm:inline ${LINK}`}>
            {messages[locale].download}
          </a>
          {LEGAL_SLUGS.map((slug) => (
            <Link key={slug} href={legalPath(locale, slug)} className={LINK}>
              {legal[locale][slug].title}
            </Link>
          ))}
          <a href={GITHUB_URL} className={LINK}>
            GitHub
          </a>
        </nav>
        <p>{year > START_YEAR ? `${START_YEAR}–${year}` : START_YEAR}</p>
      </div>
    </footer>
  );
}
