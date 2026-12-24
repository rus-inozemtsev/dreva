/** Styles of the main button of the website. */
export const PRIMARY_BUTTON =
  "inline-flex items-center rounded-control bg-brand px-4 py-2 text-base font-semibold text-brand-on outline-none hover:bg-brand-hover focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of the button of the cookie notice. */
export const NOTICE_BUTTON =
  "inline-flex items-center rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of the main button of the notes page. */
export const ACTION_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-2 rounded-control bg-foreground px-3.5 text-sm font-semibold whitespace-nowrap text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of a button without a background on the notes page. */
export const TOOL_BUTTON =
  "inline-flex h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-2.5 text-sm font-medium whitespace-nowrap text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset pointer-coarse:h-touch";

/** Styles of a secondary button with a border on the notes page. */
export const OUTLINE_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-1.5 rounded-control border border-field bg-surface px-3 text-sm font-semibold whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:h-touch";

/** Styles of an input field. */
export const FIELD =
  "h-control w-full rounded-control border border-field bg-surface px-3 text-sm outline-none focus-visible:border-foreground pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of the name of a key. */
export const KEY =
  "rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap";
