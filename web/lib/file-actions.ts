import type { IconName } from "@/components/Icon";
import type { ShortcutName } from "@/lib/shortcuts";
import { createStore, useStore } from "@/lib/store";
import { run } from "@/lib/workspace";

/** Action with the open file that only the browser or only the Mac app has. */
export interface FileAction {
  /** Name of the key combination of the action. */
  name: ShortcutName;
  icon: IconName;
  label: string;
  /** True if the action does not work with tables. */
  isForNotes?: boolean;
  run: (path: string) => Promise<unknown>;
}

/** Additional actions with the open file in the order of their buttons. */
export const fileActions = createStore<FileAction[]>([]);

/** Returns the handlers of the key combinations of the additional actions. */
export function useFileShortcuts(
  path: string,
  isTable = false,
): Partial<Record<ShortcutName, () => void>> {
  const actions = useStore(fileActions).filter(
    ({ isForNotes }) => !(isTable && isForNotes),
  );
  return Object.fromEntries(
    actions.map((action) => [
      action.name,
      () => void run(() => action.run(path)),
    ]),
  );
}
