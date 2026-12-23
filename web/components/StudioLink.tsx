import type { Locale } from "@/lib/locales";

/** Addresses of the studio site by language. */
const STUDIO_URLS: Record<Locale, string> = {
  be: "https://plotno.by",
  ru: "https://plotno.by/ru",
  en: "https://plotno.by/en",
};

/** Renders a caption with a link to the site of the studio in the same language. */
export function StudioLink({ locale }: { locale: Locale }) {
  return (
    <a
      href={STUDIO_URLS[locale]}
      className="group -mx-3 -mt-2 -mb-3.5 px-3 py-4 text-xs leading-none text-muted hover:text-foreground"
    >
      by{" "}
      <span className="border-b border-foreground/25 group-hover:border-foreground">
        plotno
      </span>
    </a>
  );
}
