/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/api-reference/functions/next-response
 */
import { type NextRequest, NextResponse } from "next/server";
import { apiUrl, publicUrl } from "@/lib/env";
import { LANGUAGE_COOKIE, languageCookie } from "@/lib/language-cookie";
import { APP_PATH, isLocale, LANGUAGE_PARAMETER } from "@/lib/locales";

/**
 * Removes the language from the address of the working part.
 *
 * - does nothing if the address has no language
 * - saves the language in the cookie if the cookie is not set
 * - redirects to the address without the language
 */
function removeLanguage({ nextUrl, cookies }: NextRequest): NextResponse {
  const locale = nextUrl.searchParams.get(LANGUAGE_PARAMETER);
  if (locale === null) {
    return NextResponse.next();
  }
  const url = new URL(`${nextUrl.pathname}${nextUrl.search}`, publicUrl());
  url.searchParams.delete(LANGUAGE_PARAMETER);
  const response = NextResponse.redirect(url);
  if (isLocale(locale) && !isLocale(cookies.get(LANGUAGE_COOKIE)?.value)) {
    response.headers.append("set-cookie", languageCookie(locale, url));
  }
  return response;
}

/**
 * Handles requests before the pages.
 *
 * - removes the language from the address of the working part
 * - forwards requests of the API to the Dreva API with the same path and query
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  return pathname.startsWith(APP_PATH)
    ? removeLanguage(request)
    : NextResponse.rewrite(apiUrl(`${pathname}${search}`));
}

export const config = { matcher: ["/app/:path*", "/api/:path*"] };
