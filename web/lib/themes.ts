/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

/** Color themes of the working part. */
export const THEMES = ["dark", "light", "system"] as const;

/** Color theme of the working part. */
export type Theme = (typeof THEMES)[number];

/** Theme that is used until the user chooses another one. */
export const DEFAULT_THEME: Theme = "dark";

/** Key under which the theme is stored. */
export const THEME_KEY = "theme";

/** Media query of the dark color scheme of the system. */
export const DARK_SCHEME = "(prefers-color-scheme: dark)";

/** Colors of the parts of the browser and of the window around the page. They match the background of the styles. */
export const THEME_COLORS = { dark: "#0a0a0a", light: "#fff7ed" };

/** Inline script that applies the stored theme before the first paint. */
export const THEME_SCRIPT = `(() => {
  try {
    const theme = localStorage.getItem("${THEME_KEY}");
    if (theme === "light" || (theme === "system" && !matchMedia("${DARK_SCHEME}").matches)) {
      document.documentElement.dataset.theme = "app-light";
    }
  } catch {}
})()`;
