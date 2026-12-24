/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Key of the local storage record about the closed cookie notice. */
export const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
const COOKIE_NOTICE_CLOSED = "closed";

/** Key of the local storage mark that the visitor is signed in. */
export const SIGNED_IN_KEY = "signed-in";

/**
 * Inline script that describes the visitor in the attributes of the document.
 *
 * - marks the devices of Apple, whose keyboards have their own names of the keys
 * - copies the marks from the local storage
 */
export const VISITOR_SCRIPT = `(() => {
  if (/Mac|iP(hone|ad)/.test(navigator.platform)) {
    document.documentElement.dataset.platform = "apple";
  }
  try {
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      document.documentElement.dataset.cookieNotice = notice;
    }
    if (localStorage.getItem("${SIGNED_IN_KEY}")) {
      document.documentElement.dataset.signedIn = "";
    }
  } catch {}
})()`;

/**
 * Hides the cookie notice.
 *
 * - marks the notice as closed on the document
 * - saves the mark in the local storage
 */
export function closeCookieNotice(): void {
  document.documentElement.dataset.cookieNotice = COOKIE_NOTICE_CLOSED;
  localStorage.setItem(COOKIE_NOTICE_KEY, COOKIE_NOTICE_CLOSED);
}
