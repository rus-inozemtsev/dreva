/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/remarkjs/react-markdown
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { isLegalSlug, legal, legalPage } from "@/lib/legal";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the page. */
interface LegalPageProps {
  locale: Locale;
  slug: string;
}

/** Page with a legal document. An unknown name leads to the "not found" page. */
export function LegalPage({ locale, slug }: LegalPageProps) {
  if (!isLegalSlug(slug)) {
    notFound();
  }
  const { title, text } = legal[locale][slug];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto inline-flex items-center gap-2">
          <Link
            href={localePath(locale)}
            className="outline-none focus-visible:underline"
          >
            <Brand />
          </Link>
          <StudioLink locale={locale} />
        </span>
        <LanguageSwitcher
          current={locale}
          label={messages[locale].languages}
          page={legalPage(slug)}
        />
      </header>
      <main className="w-full max-w-3xl flex-1 py-14">
        <h1 className="mb-6 text-3xl text-balance sm:text-4xl">{title}</h1>
        <div className="markdown">
          <Markdown>{text}</Markdown>
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
