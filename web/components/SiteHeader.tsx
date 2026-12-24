/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { DOCS_URLS } from "@/lib/docs";
import { appLink, type Locale, localePath, SIGN_IN_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the prefix of a language. */
  page?: string;
}

/** Header of the pages of the website. The link to the sign-in is hidden from signed-in visitors. */
export function SiteHeader({ locale, page }: SiteHeaderProps) {
  const { docs, languages, signIn } = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto inline-flex items-center gap-2">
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
        className={`hidden lowercase sm:inline ${TEXT_BUTTON}`}
      >
        {docs}
      </a>
      <LanguageSwitcher current={locale} label={languages} page={page} />
      <a
        href={appLink(locale, SIGN_IN_PATH)}
        className={`lowercase signed-in:hidden ${TEXT_BUTTON}`}
      >
        {signIn}
      </a>
    </header>
  );
}
