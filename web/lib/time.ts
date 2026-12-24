/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
 */

/** Language with the same format of dates for browsers that do not know the language of the page. */
const SIMILAR_LOCALE = "ru";

/** Writes a time in the language of the page. */
export function describeTime(time: number): string {
  const { lang } = document.documentElement;
  return new Date(time).toLocaleString([lang, SIMILAR_LOCALE], {
    dateStyle: "short",
    timeStyle: "short",
  });
}
