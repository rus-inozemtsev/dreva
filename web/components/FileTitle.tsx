import { type Ref, useEffect, useState } from "react";
import { titleOf, withTitle } from "@/lib/paths";
import { useTexts } from "@/lib/texts";

/** Properties of the title. */
interface FileTitleProps {
  ref: Ref<HTMLInputElement>;
  path: string;
  /** Renames the file. Returns false if the user cancels it. */
  onRename: (path: string) => Promise<boolean>;
  onError: (error: unknown) => void;
  /** Moves the focus further after Enter. */
  onEnter: () => void;
}

/** Title of the open file. A change renames the file. */
export function FileTitle({
  ref,
  path,
  onRename,
  onError,
  onEnter,
}: FileTitleProps) {
  const texts = useTexts();
  const [title, setTitle] = useState(titleOf(path));

  useEffect(() => setTitle(titleOf(path)), [path]);

  const rename = async () => {
    const next = title.trim();
    if (!next || next === titleOf(path)) {
      setTitle(titleOf(path));
      return;
    }
    try {
      if (!(await onRename(withTitle(path, next)))) {
        setTitle(titleOf(path));
      }
    } catch (error) {
      onError(error);
    }
  };

  return (
    <input
      ref={ref}
      value={title}
      aria-label={texts.title}
      autoCorrect="off"
      spellCheck={false}
      onChange={(event) => setTitle(event.target.value)}
      onBlur={() => void rename()}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onEnter();
        } else if (event.key === "Escape") {
          setTitle(titleOf(path));
        }
      }}
      className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none pointer-coarse:min-h-touch"
    />
  );
}
