/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 */
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Page for an address that does not exist. */
export function NotFoundPage({ locale }: { locale: Locale }) {
  const { missing } = messages[locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <title>{`${missing.title} — Dreva`}</title>
      <SiteHeader locale={locale} />
      <main className="flex max-w-text flex-1 flex-col items-start justify-center py-16">
        <h1 className="text-3xl leading-tight sm:text-4xl sm:leading-tight">
          {missing.title}
        </h1>
        <p className="mt-4 mb-8 text-xl">{missing.text}</p>
        <Link
          href={localePath(locale)}
          className="ui-button ui-button-secondary ui-page-size"
        >
          {missing.home}
        </Link>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
