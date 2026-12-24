/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/search
 */
"use client";

import { SEARCH_FIELD } from "@/lib/element-ids";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import { FIELD } from "@/lib/styles";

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
      className={`peer appearance-none pl-8! [&::-webkit-search-cancel-button]:grayscale ${FIELD}`}
    />
  );
}
