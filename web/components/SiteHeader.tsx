/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://tailwindcss.com/docs/responsive-design
 */
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { DOCS_URLS } from "@/lib/docs";
import { appLink, type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the prefix of a language. */
  page?: string;
  /** True on the page about the product. There the button is the main one on a narrow screen. */
  isLanding?: boolean;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the documentation, the languages and the link to the working part in one row
 * - moves the documentation and the languages to the second row on a narrow screen
 */
export function SiteHeader({ locale, page, isLanding }: SiteHeaderProps) {
  const { docs, languages, open, openInBrowser } = messages[locale];
  return (
    <header className="flex flex-wrap items-center gap-y-4 text-base">
      <span className="inline-flex items-center gap-2">
        <Link
          href={localePath(locale)}
          className="inline-flex rounded-control outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
        >
          <Brand />
        </Link>
        <StudioLink locale={locale} />
      </span>
      <a
        href={appLink(locale)}
        className={`ui-button ${isLanding ? "ui-button-brand" : "ui-button-secondary"} ui-page-size ml-auto md:hidden`}
      >
        {open}
      </a>
      <div className="flex items-center justify-between max-md:w-full md:ml-8 md:flex-1">
        <a
          href={DOCS_URLS[locale]}
          className={`lowercase underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 ${TOUCH_AREA}`}
        >
          {docs}
        </a>
        <LanguageSwitcher current={locale} label={languages} page={page} />
      </div>
      <a
        href={appLink(locale)}
        className="ui-button ui-button-secondary ui-page-size ml-6 max-md:hidden"
      >
        {openInBrowser}
      </a>
    </header>
  );
}
