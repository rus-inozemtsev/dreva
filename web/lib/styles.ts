/** Styles of the main button of the website. */
export const PRIMARY_BUTTON =
  "inline-flex items-center rounded-control bg-brand px-4 py-2 text-base font-semibold text-brand-on outline-none hover:bg-brand-hover focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of the button of the cookie notice. */
export const NOTICE_BUTTON =
  "inline-flex items-center rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50";

/** Styles of a button without a background. */
export const TEXT_BUTTON =
  "border-b border-foreground/25 text-base outline-none hover:border-brand-text focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of the main button of the working part. */
export const ACTION_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-2 rounded-control bg-foreground px-3.5 text-sm font-semibold whitespace-nowrap text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of a button without a background on the working part. */
export const TOOL_BUTTON =
  "inline-flex h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-2.5 text-sm font-medium whitespace-nowrap text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset pointer-coarse:h-touch";

/** Styles of a secondary button with a border on the working part. */
export const OUTLINE_BUTTON =
  "inline-flex h-control shrink-0 items-center gap-1.5 rounded-control border border-field bg-surface px-3 text-sm font-semibold whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 disabled:cursor-default disabled:opacity-50 pointer-coarse:h-touch";

/** Styles of an input field. */
export const FIELD =
  "h-control w-full rounded-control border border-field bg-surface px-3 text-sm outline-none focus-visible:border-foreground pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of the name of a key. */
export const KEY =
  "rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap";

/** Styles of the main button of a deletion that cannot be undone. */
export const DANGER_BUTTON = `bg-danger! hover:bg-danger/85! ${ACTION_BUTTON}`;

/** Styles of an underlined button inside a text. */
export const LINK_BUTTON =
  "rounded-sm border-b border-foreground/25 text-sm outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:min-h-touch";

/** Styles of the name of a key next to an action. It is hidden on touch and narrow screens. */
export const HINT = `${KEY} max-md:hidden pointer-coarse:hidden`;

/** Styles of a menu over the page. */
export const MENU =
  "rounded-panel border border-line bg-background p-1.5 text-sm text-foreground shadow-lg";

/** Styles of a menu item. */
export const MENU_ITEM =
  "flex min-h-8 w-full items-center gap-2 rounded-control px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover pointer-coarse:min-h-touch";

/** Styles of a window over the page. */
export const WINDOW =
  "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-panel bg-background p-5 text-sm text-foreground shadow-xl backdrop:bg-foreground/30 sm:p-6";

/** Styles of a message at the bottom of the window. */
export const NOTICE =
  "fixed bottom-[calc(var(--bottom-bar,0px)+1rem)] left-1/2 z-40 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-panel border border-line bg-surface py-1.5 pr-1.5 pl-4 text-sm shadow-lg";

/** Styles of a field of a condition. */
export const CONDITION_FIELD =
  "h-8 min-w-0 max-w-56 rounded-control border border-field bg-surface px-2 outline-none focus-visible:border-foreground pointer-coarse:h-touch pointer-coarse:text-base";

/** Styles of a cell of a table with the focus. */
export const CELL_FOCUS =
  "outline-none focus:bg-hover focus:ring-3 focus:ring-inset focus:ring-foreground/30";
