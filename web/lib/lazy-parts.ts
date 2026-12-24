/**
 * @see https://nextjs.org/docs/app/guides/lazy-loading
 */

/** Loads the editor of a note. */
export const loadEditor = () =>
  import("@/components/Editor").then(({ Editor }) => Editor);

/** Loads the view of a note for reading. */
export const loadPreview = () =>
  import("@/components/Preview").then(({ Preview }) => Preview);

/** Loads the view of a table. */
export const loadTableView = () =>
  import("@/components/TableView").then(({ TableView }) => TableView);

/** Loads all parts of the page that load only when they are needed. */
export const loadParts = () =>
  Promise.all([loadEditor(), loadPreview(), loadTableView()]);
