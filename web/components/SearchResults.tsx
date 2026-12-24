import { titleOf } from "@/lib/paths";
import { plainText } from "@/lib/plain-text";
import { useTexts } from "@/lib/texts";
import type { FoundNote } from "@/lib/types";
import { open } from "@/lib/workspace";

/** Properties of the results. */
interface SearchResultsProps {
  found: FoundNote[];
  /** Path of the open file. */
  current: string | null;
}

/** Notes that the search has found, with excerpts. */
export function SearchResults({ found, current }: SearchResultsProps) {
  const texts = useTexts();
  if (found.length === 0) {
    return (
      <p role="status" className="px-2 text-sm text-muted">
        {texts.nothingFound}
      </p>
    );
  }
  return (
    <ul>
      {found.map(({ path, excerpt }) => (
        <li key={path}>
          <button
            type="button"
            data-list-item
            aria-current={path === current ? "page" : undefined}
            onClick={() => void open(path)}
            className="block w-full rounded-control px-2 py-1.5 text-left text-sm outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset aria-[current=page]:bg-selected"
          >
            <span className="block truncate font-medium">{titleOf(path)}</span>
            <span className="line-clamp-2 leading-snug text-muted">
              {plainText(excerpt)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
