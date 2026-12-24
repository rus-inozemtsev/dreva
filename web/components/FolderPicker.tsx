/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 */
import type { Ref } from "react";
import { Icon } from "@/components/Icon";
import { flattenTree, INDENT } from "@/lib/folders";
import { fileName, folderOf, joinPath } from "@/lib/paths";
import { useTexts } from "@/lib/texts";
import type { Folder } from "@/lib/types";

/** Properties of the list. */
interface FolderPickerProps {
  ref: Ref<HTMLSelectElement>;
  path: string;
  folders: Folder[];
  /** Moves the file to a new path. */
  onMove: (path: string) => void;
}

/** Drop-down list with the folder of the open file. */
export function FolderPicker({
  ref,
  path,
  folders,
  onMove,
}: FolderPickerProps) {
  const texts = useTexts();
  return (
    <label className="ui-button ui-button-quiet min-w-0 shrink justify-start has-focus-visible:ring-3 has-focus-visible:ring-foreground/30">
      <Icon name="folder" />
      <select
        ref={ref}
        aria-label={texts.folder}
        value={folderOf(path) ?? ""}
        onChange={({ target }) =>
          onMove(joinPath(target.value || null, fileName(path)))
        }
        className="field-sizing-content max-w-40 min-w-0 appearance-none truncate bg-transparent outline-none pointer-coarse:text-base"
      >
        <option value="">{texts.noFolder}</option>
        {flattenTree(folders).map(({ folder, depth }) => (
          <option key={folder.id} value={folder.id}>
            {INDENT.repeat(depth)}
            {folder.name}
          </option>
        ))}
      </select>
    </label>
  );
}
