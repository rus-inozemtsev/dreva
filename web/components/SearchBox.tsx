import { Icon } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import { SearchField } from "@/components/SearchField";
import { HINT } from "@/lib/styles";

/** Field of the search with its icon and its key. */
export function SearchBox({ label }: { label: string }) {
  return (
    <div className="relative min-w-0 flex-1">
      <SearchField label={label} />
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
      />
      <Keys
        className={`pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 text-muted peer-placeholder-shown:md:block peer-focus:hidden! ${HINT}`}
      >
        /
      </Keys>
    </div>
  );
}
