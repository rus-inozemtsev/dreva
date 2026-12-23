/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */

/** Key of the local storage record about the closed cookie notice. */
const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
const COOKIE_NOTICE_CLOSED = "closed";

/** Inline script that sets `data-cookie-notice` on the document if the notice was closed earlier. */
export const COOKIE_NOTICE_SCRIPT = `(() => {
  try {
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      document.documentElement.dataset.cookieNotice = notice;
    }
  } catch {}
})()`;

/**
 * Hides the cookie notice.
 *
 * - marks the notice as closed on the document
 * - saves the mark in the local storage
 */
export function closeCookieNotice() {
  document.documentElement.dataset.cookieNotice = COOKIE_NOTICE_CLOSED;
  localStorage.setItem(COOKIE_NOTICE_KEY, COOKIE_NOTICE_CLOSED);
}
