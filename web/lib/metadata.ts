/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 * @see https://nextjs.org/docs/app/getting-started/images#local-images
 */
import type { Metadata, Viewport } from "next";
import type { StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import previewBe from "@/images/preview-be.png";
import previewEn from "@/images/preview-en.png";
import previewRu from "@/images/preview-ru.png";
import { publicUrl } from "@/lib/env";
import { isLegalSlug, legal, legalPage } from "@/lib/legal";
import {
  DEFAULT_LOCALE,
  LOCALE_NAMES,
  type Locale,
  localePath,
} from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Appearance of the browser around the website. */
export const viewport: Viewport = { themeColor: "oklch(98% 0.016 73.684)" };

/** Preview pictures of the website by language. */
const PREVIEWS: Record<Locale, StaticImageData> = {
  en: previewEn,
  be: previewBe,
  ru: previewRu,
};

/** Texts of a page for search engines and the preview card. */
interface PageTexts {
  title: string;
  description: string;
}

/**
 * Builds the metadata of a page in one language.
 *
 * - waits for a request to read the public address
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
async function pageMetadata(
  locale: Locale,
  { title, description }: PageTexts,
  page?: string,
): Promise<Metadata> {
  await connection();
  const url = localePath(locale, page);
  const { src, width, height } = PREVIEWS[locale];
  const languages = Object.fromEntries(
    LOCALE_NAMES.map((name) => [name, localePath(name, page)]),
  );
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...languages,
        "x-default": localePath(DEFAULT_LOCALE, page),
      },
    },
    openGraph: {
      type: "website",
      siteName: "Dreva",
      url,
      title,
      description,
      images: [{ url: src, width, height }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Builds the metadata of the home page in one language. */
export function homeMetadata(locale: Locale): Promise<Metadata> {
  return pageMetadata(locale, messages[locale]);
}

/** Builds the metadata of a legal document. An unknown name leads to the "not found" page. */
export function legalMetadata(locale: Locale, slug: string): Promise<Metadata> {
  if (!isLegalSlug(slug)) {
    notFound();
  }
  const { title, description } = legal[locale][slug];
  return pageMetadata(
    locale,
    { title: `${title} — Dreva`, description },
    legalPage(slug),
  );
}
