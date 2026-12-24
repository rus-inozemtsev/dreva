/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { AccountGate } from "@/components/AccountGate";
import { DeleteDataButton } from "@/components/DeleteDataButton";
import { SyncDetails } from "@/components/SyncDetails";
import { ThemeField } from "@/components/ThemeField";
import type { Visitor } from "@/lib/account";
import type { AppMessages } from "@/lib/app-messages";
import { SETTINGS } from "@/lib/element-ids";
import { publicUrl } from "@/lib/env";
import { SIGN_IN_PATH } from "@/lib/locales";

/** Properties of the settings. */
interface SettingsDialogProps {
  visitor: Visitor;
  texts: AppMessages;
}

/** Window with the state of the synchronization, the color theme and the data of this browser. */
export function SettingsDialog({ visitor, texts }: SettingsDialogProps) {
  return (
    <dialog id={SETTINGS} aria-label={texts.settings} className="ui-dialog">
      <h2 className="ui-dialog-title">{texts.settings}</h2>
      <div className="ui-settings">
        <section>
          <SyncDetails server={publicUrl().host} />
          <AccountGate visitor={visitor} audience="guest">
            <a href={SIGN_IN_PATH} className="ui-button ui-button-primary">
              {texts.signIn}
            </a>
          </AccountGate>
        </section>
        <ThemeField />
      </div>
      <div className="ui-dialog-buttons justify-between">
        <form method="dialog">
          <button type="submit" className="ui-button ui-button-secondary">
            {texts.close}
          </button>
        </form>
        <DeleteDataButton>{texts.deleteData}</DeleteDataButton>
      </div>
    </dialog>
  );
}
