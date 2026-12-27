/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 * @see https://nextjs.org/docs/app/getting-started/images#local-images
 */
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import preview from "@/images/preview.png";
import { publicUrl } from "@/lib/env";
import { isLegalSlug, legal, legalPage } from "@/lib/legal";
import { type Locale, localePaths, MANIFEST_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { THEME_COLORS } from "@/lib/themes";

/** Color of the browser around the page. */
const THEME_COLOR = "oklch(98% 0.016 73.684)";

/** Appearance of the browser around the website. */
export const viewport: Viewport = { themeColor: THEME_COLOR };

/** Settings of the screen of the working part. */
export const APP_VIEWPORT: Viewport = {
  themeColor: THEME_COLORS.dark,
  viewportFit: "cover",
};

/** Texts of a page for search engines and the preview card. */
interface PageTexts {
  title: string;
  description: string;
}

/**
 * Builds the metadata of a page in one language.
 *
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
function pageMetadata(
  locale: Locale,
  { title, description }: PageTexts,
  page?: string,
): Metadata {
  const paths = localePaths(page);
  const url = paths[locale];
  const { src, width, height } = preview;
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...paths, "x-default": paths.en },
    },
    openGraph: {
      type: "website",
      siteName: "Dreva",
      url,
      title,
      description,
      images: [{ url: src, width, height, alt: "Dreva by Plotno" }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Builds the metadata of the home page in one language. */
export function homeMetadata(locale: Locale): Metadata {
  return pageMetadata(locale, messages[locale]);
}

/** Builds the metadata of the working part. Search engines do not index it. */
export function appMetadata(locale: Locale): Metadata {
  const { title, description } = messages[locale];
  return {
    title,
    description,
    robots: { index: false },
    manifest: MANIFEST_PATH,
  };
}

/** Builds the metadata of a legal document. An unknown name leads to the "not found" page. */
export function legalMetadata(locale: Locale, slug: string): Metadata {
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
