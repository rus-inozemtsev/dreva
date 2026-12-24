/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/remarkjs/react-markdown
 */
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { isLegalSlug, legal, legalPage } from "@/lib/legal";
import type { Locale } from "@/lib/locales";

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
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} page={legalPage(slug)} />
      <main className="w-full max-w-text flex-1 py-16">
        <h1 className="mb-6 text-4xl text-balance">{title}</h1>
        <div className="markdown">
          <Markdown>{text}</Markdown>
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
