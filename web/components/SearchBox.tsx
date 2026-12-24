import { Icon } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import { SearchField } from "@/components/SearchField";
import { HINT } from "@/lib/styles";

/** Row of the side panel with the search, its icon and its key. */
export function SearchBox({ label }: { label: string }) {
  return (
    <label className="flex h-control min-w-0 flex-1 cursor-text items-center gap-2.5 rounded-control px-2 text-muted hover:bg-hover has-focus:bg-selected has-focus:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-foreground/30 has-focus-visible:ring-inset pointer-coarse:h-touch">
      <Icon name="search" />
      <SearchField label={label} />
      <Keys
        className={`peer-focus:hidden peer-not-placeholder-shown:hidden ${HINT}`}
      >
        /
      </Keys>
    </label>
  );
}
