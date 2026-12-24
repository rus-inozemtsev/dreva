"use client";

import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import { chooseTheme, theme } from "@/lib/theme";
import { THEMES } from "@/lib/themes";

/** Section of the settings with the color theme. */
export function ThemeField() {
  const texts = useTexts();
  const current = useStore(theme);
  return (
    <section>
      <h3>{texts.theme}</h3>
      <div
        role="group"
        aria-label={texts.theme}
        className="flex flex-wrap gap-1"
      >
        {THEMES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === current}
            onClick={() => chooseTheme(item)}
            className={`ui-button ui-button-quiet ${item === current ? "ui-selected" : ""}`}
          >
            {texts.themes[item]}
          </button>
        ))}
      </div>
    </section>
  );
}
