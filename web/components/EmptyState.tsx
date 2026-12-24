"use client";

import { Icon } from "@/components/Icon";
import { Tree } from "@/components/Tree";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Locale } from "@/lib/locales";
import type { Messages } from "@/lib/messages";
import { useShortcutText } from "@/lib/shortcuts";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/lib/styles";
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

/** Page without an open note: the first steps, or the notes that changed last. */
export function EmptyState({
  locale,
  notes,
  texts,
  onOpen,
  onCreate,
}: EmptyStateProps) {
  const keys = useShortcutText("newNote");
  const create = (
    <button type="button" onClick={onCreate} className={PRIMARY_BUTTON}>
      {texts.newNote}
      {keys && <span className="ml-2 font-normal opacity-60">{keys}</span>}
    </button>
  );

  if (notes.length === 0) {
    return (
      <section className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center md:py-24">
        <Tree className="size-20" />
        <h1 className="text-2xl">{texts.emptyTitle}</h1>
        <p className="text-pretty text-muted">{texts.emptyText}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          {create}
          <a href={DOWNLOAD_URL} className={`${OUTLINE_BUTTON} py-2`}>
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
    <section className="mx-auto max-w-2xl md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">{texts.recent}</h1>
        {create}
      </div>
      <ul className="mt-5 divide-y divide-line border-y border-line">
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
              <time dateTime={updatedAt} className="text-sm text-muted">
                {format.format(new Date(updatedAt))}
              </time>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
