/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event
 */
import { createStore } from "@/lib/store";
import {
  DARK_SCHEME,
  DEFAULT_THEME,
  type Theme,
  THEME_COLORS,
  THEME_KEY,
  THEMES,
} from "@/lib/themes";

/** Chosen theme. */
export const theme = createStore<Theme>(DEFAULT_THEME);

/** Returns the stored theme, or the default one. */
function readTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY);
  return THEMES.find((item) => item === stored) ?? DEFAULT_THEME;
}

/** Applies the colors of the chosen theme to the document and to the browser around it. */
function applyTheme(): void {
  const chosen = theme.get();
  const isDark =
    chosen === "system"
      ? window.matchMedia(DARK_SCHEME).matches
      : chosen === "dark";
  document.documentElement.dataset.theme = isDark ? "app-dark" : "app-light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", isDark ? THEME_COLORS.dark : THEME_COLORS.light);
}

/** Stores a theme and applies it. */
export function chooseTheme(next: Theme): void {
  localStorage.setItem(THEME_KEY, next);
  theme.set(next);
}

/**
 * Keeps the colors of the document equal to the chosen theme.
 *
 * - reads the stored theme and applies it
 * - follows the choice, the color scheme of the system and the other windows
 * - returns a function that stops it
 */
export function watchTheme(): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const stop = theme.subscribe(applyTheme);
  theme.set(readTheme());
  window
    .matchMedia(DARK_SCHEME)
    .addEventListener("change", applyTheme, { signal });
  window.addEventListener(
    "storage",
    ({ key }) => {
      if (key === THEME_KEY || key === null) {
        theme.set(readTheme());
      }
    },
    { signal },
  );
  return () => {
    controller.abort();
    stop();
  };
}
