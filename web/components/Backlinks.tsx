import { useEffect, useState } from "react";
import { titleOf } from "@/lib/paths";
import { useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";
import { currentNotes, open } from "@/lib/workspace";

/** Properties of the list. */
interface BacklinksProps {
  path: string;
  contents: Contents;
}

/** Notes that link to the open note. */
export function Backlinks({ path, contents }: BacklinksProps) {
  const texts = useTexts();
  const [sources, setSources] = useState<string[]>([]);

  useEffect(() => {
    let isCurrent = true;
    currentNotes()
      .vault.findBacklinks(path)
      .then(
        (found) => {
          if (isCurrent) {
            setSources(found);
          }
        },
        () => undefined,
      );
    return () => {
      isCurrent = false;
    };
  }, [path, contents]);

  const visible = sources.filter((source) =>
    contents.notes.some(({ id }) => id === source),
  );
  if (visible.length === 0) {
    return null;
  }
  return (
    <section className="mt-6 border-t border-line pt-4 text-sm">
      <h2 className="text-sm text-muted">{texts.backlinks}</h2>
      <ul className="mt-2 space-y-1">
        {visible.map((source) => (
          <li key={source}>
            <button
              type="button"
              onClick={() => void open(source)}
              className="text-left text-danger outline-none hover:underline focus-visible:underline pointer-coarse:min-h-touch"
            >
              {titleOf(source)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
