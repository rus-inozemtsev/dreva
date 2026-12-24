/**
 * @see https://github.com/remarkjs/react-markdown#appendix-b-components
 * @see https://github.com/remarkjs/remark-gfm
 */
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Picture } from "@/components/Picture";
import { readTarget, remarkWikiLinks, stripFrontMatter } from "@/lib/markdown";
import { createLinked } from "@/lib/note-actions";
import { findByLink, folderOf, resolveAddress } from "@/lib/paths";
import type { Contents } from "@/lib/types";
import { open } from "@/lib/workspace";

/** Address with a scheme. */
const EXTERNAL = /^[a-z][a-z\d+.-]*:/i;

/** Properties of the rendered text. */
interface PreviewProps {
  /** Path of the note. */
  path: string;
  text: string;
  contents: Contents;
}

/** Rendered Markdown with links between notes and pictures of the storage. A link without a note is dashed. */
export function Preview({ path, text, contents }: PreviewProps) {
  const paths = contents.notes.map(({ id }) => id);

  /** Returns the path of a picture of the storage. */
  const findPicture = (address: string) => {
    const target = readTarget("picture", address);
    return target
      ? findByLink(contents.pictures, target)
      : resolveAddress(path, address);
  };

  return (
    <div className="markdown select-text">
      <Markdown
        remarkPlugins={[remarkGfm, remarkWikiLinks]}
        components={{
          a({ href = "", children }) {
            const target = readTarget("note", href);
            const address = EXTERNAL.test(href)
              ? null
              : resolveAddress(path, href);
            const note = target
              ? findByLink(paths, target)
              : paths.find((item) => item === address);
            if (target || note) {
              return (
                <button
                  type="button"
                  onClick={() =>
                    void (note
                      ? open(note)
                      : createLinked(target ?? "", folderOf(path)))
                  }
                  className={`inline rounded-sm border-b text-left outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 ${note ? "border-foreground/30" : "border-dashed border-foreground/50 text-muted"}`}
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
        {stripFrontMatter(text)}
      </Markdown>
    </div>
  );
}
