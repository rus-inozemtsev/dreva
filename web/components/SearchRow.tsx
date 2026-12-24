import { CreateTools } from "@/components/CreateTools";
import { SearchBox } from "@/components/SearchBox";
import type { AppMessages } from "@/lib/app-messages";

/** Row of the side panel with the search and the buttons that create a folder and a table. */
export function SearchRow({ texts }: { texts: AppMessages }) {
  return (
    <div className="flex shrink-0 items-center">
      <SearchBox label={texts.search} />
      <CreateTools texts={texts} />
    </div>
  );
}
