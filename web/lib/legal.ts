import { be } from "@/content/legal/be";
import { en } from "@/content/legal/en";
import { ru } from "@/content/legal/ru";
import { type Locale, localePath } from "@/lib/locales";

/** Names of the legal documents in the order of the footer. */
export const LEGAL_SLUGS = ["privacy", "terms"] as const;

/** Name of a legal document. */
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

/** Legal document in one language. The text is in Markdown. */
interface LegalDocument {
  title: string;
  /** Title for the footer. */
  shortTitle: string;
  description: string;
  text: string;
}

/** Legal documents in one language. */
export type LegalDocuments = Record<LegalSlug, LegalDocument>;

/** Legal documents in each language. */
export const legal: Record<Locale, LegalDocuments> = { en, be, ru };

/** Checks that a legal document with this name exists. */
export function isLegalSlug(slug: string): slug is LegalSlug {
  return LEGAL_SLUGS.some((name) => name === slug);
}

/** Returns the path of a legal document without the prefix of a language. */
export function legalPage(slug: LegalSlug): string {
  return `/legal/${slug}`;
}

/** Returns the path of a legal document in one language. */
export function legalPath(locale: Locale, slug: LegalSlug): string {
  return localePath(locale, legalPage(slug));
}
