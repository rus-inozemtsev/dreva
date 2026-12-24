/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles that extend the area of a small link on a touch screen. */
export const TOUCH_AREA =
  "relative before:absolute before:-inset-x-3.5 before:-inset-y-3 not-pointer-coarse:before:hidden";

/** Styles of an underlined button inside a text. */
export const LINK_BUTTON =
  "rounded-sm border-b border-foreground/25 text-sm outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:min-h-touch";

/** Styles of the name of a key next to an action. It is hidden on touch screens and on narrow pages of the browser. */
export const HINT = "ui-key max-md:in-browser:hidden pointer-coarse:hidden";

/** Styles of the place for messages at the bottom of the window. */
export const NOTICES =
  "fixed bottom-[calc(var(--bottom-bar,0px)+1rem)] left-1/2 z-40 flex w-full -translate-x-1/2 flex-col items-center gap-2 pointer-events-none *:pointer-events-auto";

/** Styles of a field of a condition. */
export const CONDITION_FIELD = "ui-field w-auto max-w-56";

/** Styles of a cell of a table with the focus. */
export const CELL_FOCUS =
  "outline-none focus:bg-hover focus:ring-3 focus:ring-inset focus:ring-foreground/30";
