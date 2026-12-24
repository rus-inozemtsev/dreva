/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
 */
import { useEffect, useState } from "react";
import { currentNotes } from "@/lib/workspace";

/** Types of the pictures whose contents do not reveal their type to the browser. */
const TYPES: Record<string, string> = { svg: "image/svg+xml" };

/** Properties of the picture. */
interface PictureProps {
  /** Path of the file. */
  path: string;
  alt?: string;
}

/** Picture from the open storage. */
export function Picture({ path, alt }: PictureProps) {
  const [address, setAddress] = useState<string>();

  useEffect(() => {
    let url = "";
    let isCurrent = true;
    const type = TYPES[path.split(".").at(-1)?.toLowerCase() ?? ""];
    currentNotes()
      .vault.storage.readBlob(path)
      .then(
        (blob) => {
          if (isCurrent) {
            url = URL.createObjectURL(new Blob([blob], { type }));
            setAddress(url);
          }
        },
        () => undefined,
      );
    return () => {
      isCurrent = false;
      URL.revokeObjectURL(url);
    };
  }, [path]);

  return <img src={address} alt={alt} />;
}
