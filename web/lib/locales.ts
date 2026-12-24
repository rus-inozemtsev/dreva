/** Languages of the website with the prefixes of their paths. */
export const LOCALES = { en: "", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Returns the path of a page in one language. Without a page, returns the path of the home page. */
export function localePath(locale: Locale, page = ""): string {
  return `${LOCALES[locale]}${page}` || "/";
}

/** Path of the working part. It does not depend on the language. */
export const APP_PATH = "/app";

/** Address parameter with the language of the page that opens the working part. */
export const LANGUAGE_PARAMETER = "lang";

/** Address parameter that creates a note at the start. */
export const CREATE_PARAMETER = "new";

/** Path of the page that sends the visitor to the sign-in. */
export const SIGN_IN_PATH = `${APP_PATH}/sign-in`;

/** Path of the page that opens the account. */
export const ACCOUNT_PATH = `${APP_PATH}/account`;

/** Returns true if the website has this language. */
export function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === "string" && Object.hasOwn(LOCALES, value);
}

/** Builds the link to the working part from a page in the given language. */
export function appLink(locale: Locale, path = APP_PATH): string {
  return `${path}?${LANGUAGE_PARAMETER}=${locale}`;
}

/** Builds the paths of a page in every language. */
export function localePaths(page = ""): Record<Locale, string> {
  return {
    en: localePath("en", page),
    be: localePath("be", page),
    ru: localePath("ru", page),
  };
}
