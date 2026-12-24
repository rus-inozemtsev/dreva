/**
 * @see https://github.com/remarkjs/react-markdown#appendix-b-components
 * @see https://github.com/remarkjs/remark-gfm
 */
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { NoteSummary } from "@/lib/types";
import { findByTitle, readNoteTitle, remarkWikiLinks } from "@/lib/wiki-links";

/** Properties of the rendered text. */
interface PreviewProps {
  content: string;
  notes: NoteSummary[];
  onOpenTitle: (title: string) => void;
}

/** Rendered Markdown with links between notes. A link without a note is dashed. */
export function Preview({ content, notes, onOpenTitle }: PreviewProps) {
  return (
    <div className="markdown">
      <Markdown
        remarkPlugins={[remarkGfm, remarkWikiLinks]}
        components={{
          a({ href, children }) {
            const title = readNoteTitle(href);
            if (title === null) {
              return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              );
            }
            return (
              <button
                type="button"
                onClick={() => onOpenTitle(title)}
                className={`inline cursor-pointer border-b text-left text-danger outline-none hover:border-danger focus-visible:border-danger ${findByTitle(notes, title) ? "border-danger/30" : "border-dashed border-danger/50 opacity-70"}`}
              >
                {children}
              </button>
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
