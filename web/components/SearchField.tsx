/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/search
 */
"use client";

import { SEARCH_FIELD } from "@/lib/element-ids";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Field of the search in the notes. */
export function SearchField({ label }: { label: string }) {
  const text = useStore(searchText);
  return (
    <input
      id={SEARCH_FIELD}
      data-list-item
      type="search"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      enterKeyHint="search"
      value={text}
      onChange={(event) => searchText.set(event.target.value)}
      placeholder={label}
      aria-label={label}
      className="peer w-full min-w-0 appearance-none bg-transparent text-foreground outline-none placeholder:text-muted pointer-coarse:text-base [&::-webkit-search-cancel-button]:grayscale"
    />
  );
}
