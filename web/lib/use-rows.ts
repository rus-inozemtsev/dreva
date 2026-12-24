/**
 * @see https://react.dev/reference/react/useEffect#fetching-data-with-effects
 */
import { useEffect, useEffectEvent, useState } from "react";
import { type BaseFile, type View, viewFilter } from "@/lib/base-file";
import { UnsupportedError } from "@/lib/expressions";
import { type KnownProperty, loadRows, type TableRows } from "@/lib/table-data";
import type { Contents } from "@/lib/types";
import type { Table } from "@/lib/use-table";
import { currentNotes } from "@/lib/workspace";

/** Number of rows that appear at once. */
const PAGE_SIZE = 200;

/** Notes of the shown view. */
interface Rows {
  /** Notes with the values of the columns. They are null until the first loading ends. */
  found: TableRows | null;
  /** Properties that occur in the notes. */
  known: KnownProperty[];
  /** Condition that cannot be calculated. */
  unsupported: string;
  showMore: () => void;
}

/** Loads the notes of a view and the properties that occur in all notes. */
async function load(base: BaseFile, view: View, limit: number) {
  const { files } = currentNotes();
  const sort = view.group ? [view.group, ...view.sort] : view.sort;
  const count = Math.min(limit, view.limit ?? limit);
  const [rows, known] = await Promise.all([
    loadRows(files, viewFilter(base, view), sort, view.columns, count),
    files.listProperties(),
  ]);
  return { rows, known };
}

/** Loads the notes of the shown view again after every change of the view and of the files. */
export function useRows(
  { base, view, edits, showError }: Table,
  contents: Contents,
): Rows {
  const [found, setFound] = useState<TableRows | null>(null);
  const [known, setKnown] = useState<KnownProperty[]>([]);
  const [unsupported, setUnsupported] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const show = useEffectEvent(
    ({ rows, known: properties }: Awaited<ReturnType<typeof load>>) => {
      setUnsupported("");
      setKnown(properties);
      const visible = rows.rows.filter((row) =>
        contents.notes.some(({ id }) => id === row.path),
      );
      const hiddenCount = rows.rows.length - visible.length;
      const total = Math.min(rows.total, view?.limit ?? rows.total);
      setFound({ rows: visible, total: total - hiddenCount });
    },
  );

  const fail = useEffectEvent((cause: unknown) => {
    setFound({ rows: [], total: 0 });
    if (cause instanceof UnsupportedError) {
      setUnsupported(cause.message);
    } else {
      showError(cause);
    }
  });

  useEffect(() => {
    if (!base || !view) {
      return;
    }
    let isCurrent = true;
    load(base, view, limit).then(
      (result) => {
        if (isCurrent) {
          show(result);
        }
      },
      (cause: unknown) => {
        if (isCurrent) {
          fail(cause);
        }
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [base, view, limit, edits, contents]);

  return {
    found,
    known,
    unsupported,
    showMore: () => setLimit(limit + PAGE_SIZE),
  };
}
