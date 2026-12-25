/**
 * @see https://help.obsidian.md/embeds
 */

/** Link or embedded file, with an optional heading and an optional text. */
export const WIKI_LINK =
  /(!?)\[\[([^[\]|#\n]+)(#[^[\]|\n]*)?(?:\|([^[\]\n]*))?\]\]/;

/** Name of a picture. */
export const PICTURE = /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i;
