/** Languages of the website with the prefixes of their paths. */
export const LOCALES = { en: "", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Language of the paths without a prefix. */
export const DEFAULT_LOCALE: Locale = "en";

/** Languages of the website in the order of the language switcher. */
export const LOCALE_NAMES = Object.keys(LOCALES) as Locale[];

/** Returns the path of a page in one language. Without a page, returns the path of the home page. */
export function localePath(locale: Locale, page = ""): string {
  return `${LOCALES[locale]}${page}` || "/";
}

/** Path of the page about the product without the prefix of a language. */
export const ABOUT_PAGE = "/about";
