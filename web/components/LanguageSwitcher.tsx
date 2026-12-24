/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { type Locale, localePaths } from "@/lib/locales";

/** Links to the page in each language. */
export function LanguageSwitcher({
  current,
  label,
  page,
}: {
  current: Locale;
  label: string;
  /** Path of the page without the language. */
  page?: string;
}) {
  return (
    <nav aria-label={label} className="-mb-px flex gap-3">
      {Object.entries(localePaths(page)).map(([locale, path]) => (
        <Link
          key={locale}
          href={path}
          hrefLang={locale}
          aria-current={locale === current ? "page" : undefined}
          className="border-b border-transparent text-muted hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
