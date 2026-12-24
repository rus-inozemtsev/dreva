import { ToolButton } from "@/components/ToolButton";
import { fileActions } from "@/lib/file-actions";
import { useStore } from "@/lib/store";
import { run } from "@/lib/workspace";

/** Properties of the buttons. */
interface FileActionsProps {
  path: string;
  isTable?: boolean;
}

/** Buttons of the additional actions with the open file. */
export function FileActions({ path, isTable = false }: FileActionsProps) {
  return useStore(fileActions)
    .filter(({ isForNotes }) => !(isTable && isForNotes))
    .map((action) => (
      <ToolButton
        key={action.name}
        icon={action.icon}
        label={action.label}
        shortcut={action.name}
        onClick={() => void run(() => action.run(path))}
      />
    ));
}
