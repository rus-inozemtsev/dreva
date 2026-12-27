/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://tailwindcss.com/docs/responsive-design
 */
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { DOCS_URLS } from "@/lib/docs";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the prefix of a language. */
  page?: string;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the documentation and the languages in one row
 * - moves the documentation to the second row on a narrow screen
 */
export function SiteHeader({ locale, page }: SiteHeaderProps) {
  const { docs, languages } = messages[locale];
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-y-4 text-base md:flex">
      <span className="inline-flex h-10 items-center gap-2 pointer-coarse:h-touch">
        <Link
          href={localePath(locale)}
          className="inline-flex rounded-control outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
        >
          <Brand />
        </Link>
        <StudioLink locale={locale} />
      </span>
      <a
        href={DOCS_URLS[locale]}
        className={`justify-self-start lowercase underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 max-md:order-last md:mr-auto md:ml-8 ${TOUCH_AREA}`}
      >
        {docs}
      </a>
      <LanguageSwitcher current={locale} label={languages} page={page} />
    </header>
  );
}
