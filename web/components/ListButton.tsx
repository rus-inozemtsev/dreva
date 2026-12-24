"use client";

import type { IconName } from "@/components/Icon";
import { ToolButton } from "@/components/ToolButton";
import { type Action, runAction } from "@/lib/actions";
import type { ShortcutName } from "@/lib/shortcuts";

/** Properties of the button. */
interface ListButtonProps {
  action: Action;
  icon: IconName;
  label: string;
  shortcut?: ShortcutName;
}

/** Button with an icon that runs one of the common actions. */
export function ListButton({ action, ...props }: ListButtonProps) {
  return <ToolButton {...props} onClick={() => runAction(action)} />;
}
