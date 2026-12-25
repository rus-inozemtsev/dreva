/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

/** Key under which the narrow form of the side panel is stored. */
export const SIDEBAR_KEY = "sidebar-compact";

/** Inline script that applies the stored form of the side panel before the first paint. */
export const SIDEBAR_SCRIPT = `(() => {
  try {
    if (localStorage.getItem("${SIDEBAR_KEY}") !== null) {
      document.documentElement.dataset.sidebar = "compact";
    }
  } catch {}
})()`;
