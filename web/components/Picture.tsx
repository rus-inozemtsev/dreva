/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static
 */
import { useEffect, useState } from "react";
import { currentNotes } from "@/lib/workspace";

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
    let isCurrent = true;
    const loading = currentNotes().files.pictureUrl(path);
    loading.then(
      (url) => {
        if (isCurrent) {
          setAddress(url);
        }
      },
      () => undefined,
    );
    return () => {
      isCurrent = false;
      loading.then(URL.revokeObjectURL, () => undefined);
    };
  }, [path]);

  return <img src={address} alt={alt} />;
}
