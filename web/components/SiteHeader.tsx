/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { DOCS_URLS } from "@/lib/docs";
import { accountUrl, authPageUrl } from "@/lib/env";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { getAccount } from "@/lib/session";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Path of the page without the prefix of a language. */
  page?: string;
}

/**
 * Header of the pages of the website.
 *
 * - shows the mark, the name of the product and the link to the studio
 * - shows the account menu to a signed-in visitor
 * - shows the links to the documentation and to the sign-in and the languages to the others
 */
export async function SiteHeader({ locale, page }: SiteHeaderProps) {
  const account = await getAccount();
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
      {account ? (
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl(locale)}
          page={page}
        />
      ) : (
        <>
          <a
            href={DOCS_URLS[locale]}
            className={`hidden sm:inline ${TEXT_BUTTON}`}
          >
            {docs}
          </a>
          <LanguageSwitcher current={locale} label={languages} page={page} />
          <a href={authPageUrl(locale, "/sign-in")} className={TEXT_BUTTON}>
            {signIn}
          </a>
        </>
      )}
    </header>
  );
}
