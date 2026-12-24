"use client";

import { Icon } from "@/components/Icon";
import { Tree } from "@/components/Tree";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import type { Messages } from "@/lib/messages";
import { useShortcutText } from "@/lib/shortcuts";
import { ACTION_BUTTON, OUTLINE_BUTTON } from "@/lib/styles";
import type { NoteSummary } from "@/lib/types";

/** Number of the notes in the list of recent ones. */
const RECENT_COUNT = 6;

/** Properties of the page without an open note. */
interface EmptyStateProps {
  locale: Locale;
  notes: NoteSummary[];
  texts: Messages["workspace"];
  onOpen: (id: string) => void;
  onCreate: () => void;
}

/** Page without an open note: the first step, or the notes that changed last. */
export function EmptyState({
  locale,
  notes,
  texts,
  onOpen,
  onCreate,
}: EmptyStateProps) {
  const keys = useShortcutText("newNote");
  const create = (
    <button type="button" onClick={onCreate} className={ACTION_BUTTON}>
      {texts.create}
      <kbd
        aria-hidden="true"
        className="font-sans text-xs font-normal opacity-70 pointer-coarse:hidden"
      >
        {keys}
      </kbd>
    </button>
  );

  if (notes.length === 0) {
    return (
      <section className="m-auto flex max-w-sm flex-col items-center gap-5 py-16 text-center">
        <Tree className="size-20 text-brand-text" />
        <p className="text-base">{texts.emptyTitle}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {create}
          <a href={DOWNLOAD_URL} className={OUTLINE_BUTTON}>
            <Icon name="download" />
            {texts.download}
          </a>
        </div>
      </section>
    );
  }

  const recent = notes
    .toSorted((first, second) =>
      second.updatedAt.localeCompare(first.updatedAt),
    )
    .slice(0, RECENT_COUNT);
  const format = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Minsk",
  });
  return (
    <section className="mx-auto w-full max-w-text max-md:pt-3 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">{texts.recent}</h1>
        {create}
      </div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {recent.map(({ id, title, updatedAt }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onOpen(id)}
              className="flex w-full items-baseline gap-4 px-2 py-2.5 text-left outline-none hover:bg-hover focus-visible:bg-hover"
            >
              <span className="min-w-0 flex-1 truncate font-medium">
                {title}
              </span>
              <time
                dateTime={updatedAt}
                className="text-sm text-muted tabular-nums"
              >
                {format.format(new Date(updatedAt))}
              </time>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
