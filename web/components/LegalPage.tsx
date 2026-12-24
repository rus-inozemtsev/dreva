/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/remarkjs/react-markdown
 */
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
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

/** Link in the text of a document. */
function DocumentLink({ href, children }: ComponentProps<"a">) {
  return (
    <a
      href={href}
      className="border-b border-foreground/25 outline-none hover:border-brand-text focus-visible:border-foreground"
    >
      {children}
    </a>
  );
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
      <main className="document my-16 w-full max-w-text flex-1 wrap-anywhere">
        <h1 className="max-sm:text-[2rem]">{title}</h1>
        <Markdown components={{ a: DocumentLink }}>{text}</Markdown>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
