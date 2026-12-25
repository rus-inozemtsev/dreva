/**
 * @see https://github.com/remarkjs/react-markdown#appendix-b-components
 * @see https://github.com/remarkjs/remark-gfm
 */
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Picture } from "@/components/Picture";
import { highlight } from "@/lib/editor/highlight";
import { findTextPoint, type TextPoint } from "@/lib/editor/text-point";
import {
  measureFrontMatter,
  readTarget,
  rehypeOffsets,
  remarkWikiLinks,
} from "@/lib/markdown";
import { followLink, resolveLink } from "@/lib/note-links";
import { findByLink, resolveAddress } from "@/lib/paths";
import type { Contents } from "@/lib/types";

/** Address with a scheme. */
const EXTERNAL = /^[a-z][a-z\d+.-]*:/i;

/** Properties of the rendered text. */
interface PreviewProps {
  /** Path of the note. */
  path: string;
  text: string;
  contents: Contents;
  /** Runs when the user clicks the text outside its links. */
  onEdit: (point: TextPoint) => void;
}

/** Rendered Markdown with links between notes and pictures of the storage. A link without a note is dashed. */
export function Preview({ path, text, contents, onEdit }: PreviewProps) {
  const start = measureFrontMatter(text);

  /** Returns the path of a picture of the storage. */
  const findPicture = (address: string) => {
    const target = readTarget("picture", address);
    return target
      ? findByLink(contents.pictures, target)
      : resolveAddress(path, address);
  };

  return (
    <div
      className="markdown min-h-80 cursor-text select-text"
      onClick={(event) => {
        const point = findTextPoint(event.nativeEvent, text, start);
        if (point) {
          onEdit(point);
        }
      }}
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkWikiLinks]}
        rehypePlugins={[rehypeOffsets]}
        components={{
          a({ href = "", children }) {
            const target = readTarget("note", href);
            const link = resolveLink(
              target ? { target } : { address: href },
              path,
              contents,
            );
            if (link && link.kind !== "external") {
              return (
                <button
                  type="button"
                  onClick={() => followLink(link, path)}
                  className={`inline rounded-sm border-b text-left outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 ${link.kind === "note" ? "border-foreground/30" : "border-dashed border-foreground/50 text-muted"}`}
                >
                  {children}
                </button>
              );
            }
            return EXTERNAL.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            );
          },
          code({ className = "", children }) {
            const [, name] = /language-(\S+)/.exec(className) ?? [];
            return (
              <code>
                {name && typeof children === "string"
                  ? highlight(children, name).map(({ from, text, style }) => (
                      <span key={from} className={style}>
                        {text}
                      </span>
                    ))
                  : children}
              </code>
            );
          },
          input({ checked }) {
            return (
              <input
                type="checkbox"
                checked={checked === true}
                readOnly
                aria-readonly
                tabIndex={-1}
                className="ui-checkbox pointer-events-none mr-1.5 align-text-bottom"
              />
            );
          },
          img({ src, alt }) {
            const address = typeof src === "string" ? src : "";
            if (EXTERNAL.test(address)) {
              return <img src={address} alt={alt} />;
            }
            const file = findPicture(address);
            return file ? (
              <Picture path={file} alt={alt} />
            ) : (
              <span>{alt}</span>
            );
          },
        }}
      >
        {text.slice(start)}
      </Markdown>
    </div>
  );
}
