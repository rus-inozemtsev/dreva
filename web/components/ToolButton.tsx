import { Icon, type IconName } from "@/components/Icon";
import type { ShortcutName } from "@/lib/shortcuts";
import { useShortcutText } from "@/lib/use-shortcuts";

/** Properties of a button of a toolbar. */
interface ToolButtonProps {
  icon: IconName;
  label: string;
  shortcut?: ShortcutName;
  /** Shows the label next to the icon. Otherwise the label is only a hint. */
  hasLabel?: boolean;
  isExpanded?: boolean;
  className?: string;
  onClick: () => void;
}

/** Button of a toolbar with an icon and a hint about its key combination. */
export function ToolButton({
  icon,
  label,
  shortcut,
  hasLabel,
  isExpanded,
  className = "",
  onClick,
}: ToolButtonProps) {
  const keys = useShortcutText(shortcut);
  return (
    <button
      type="button"
      title={`${label} ${keys}`.trim()}
      aria-label={hasLabel ? undefined : label}
      aria-expanded={isExpanded}
      onClick={onClick}
      className={`ui-button ui-button-quiet ${hasLabel ? "" : "ui-button-icon"} aria-expanded:bg-hover aria-expanded:text-foreground ${className}`}
    >
      <Icon name={icon} />
      {hasLabel && label}
    </button>
  );
}
