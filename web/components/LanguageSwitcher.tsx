/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { LOCALE_NAMES, type Locale, localePath } from "@/lib/locales";

/** Properties of the language switcher. */
interface LanguageSwitcherProps {
  current: Locale;
  label: string;
  /** Path of the page without the prefix of a language. */
  page?: string;
}

/** Links to the page in each language. */
export function LanguageSwitcher({
  current,
  label,
  page,
}: LanguageSwitcherProps) {
  return (
    <nav aria-label={label} className="flex gap-3">
      {LOCALE_NAMES.map((locale) => (
        <Link
          key={locale}
          href={localePath(locale, page)}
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
