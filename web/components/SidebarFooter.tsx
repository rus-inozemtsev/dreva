import { ActionButton } from "@/components/ActionButton";
import { Icon } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import type { AppMessages } from "@/lib/app-messages";
import { HINT } from "@/lib/styles";

/** Properties of the buttons. */
interface SidebarFooterProps {
  texts: AppMessages;
  className?: string;
}

/** Buttons under the list that open the keys and the settings. */
export function SidebarFooter({ texts, className = "" }: SidebarFooterProps) {
  return (
    <div className={`flex flex-col border-t border-line p-2 ${className}`}>
      <ActionButton
        action="openShortcuts"
        className="ui-button ui-button-quiet justify-start"
      >
        <Icon name="keys" />
        {texts.keyboard}
        <Keys className={`ml-auto ${HINT}`}>?</Keys>
      </ActionButton>
      <ActionButton
        action="openSettings"
        className="ui-button ui-button-quiet justify-start"
      >
        <Icon name="settings" />
        {texts.settings}
      </ActionButton>
    </div>
  );
}
