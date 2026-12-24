/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 */
import { AccountGate } from "@/components/AccountGate";
import { DeleteDataButton } from "@/components/DeleteDataButton";
import { SyncDetails } from "@/components/SyncDetails";
import type { Visitor } from "@/lib/account";
import type { AppMessages } from "@/lib/app-messages";
import { SETTINGS } from "@/lib/element-ids";
import { publicUrl } from "@/lib/env";
import { SIGN_IN_PATH } from "@/lib/locales";
import { ACTION_BUTTON, OUTLINE_BUTTON, WINDOW } from "@/lib/styles";

/** Properties of the settings. */
interface SettingsDialogProps {
  visitor: Visitor;
  texts: AppMessages;
}

/** Window with the state of the synchronization and the data of this browser. */
export function SettingsDialog({ visitor, texts }: SettingsDialogProps) {
  return (
    <dialog
      id={SETTINGS}
      aria-label={texts.settings}
      className={`max-w-dialog ${WINDOW}`}
    >
      <h2 className="text-lg">{texts.settings}</h2>
      <section className="mt-5 flex flex-col items-start gap-3">
        <h3 className="font-semibold">{texts.syncTitle}</h3>
        <SyncDetails server={publicUrl().host} />
        <AccountGate visitor={visitor} audience="guest">
          <a href={SIGN_IN_PATH} className={ACTION_BUTTON}>
            {texts.signIn}
          </a>
        </AccountGate>
      </section>
      <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
        <form method="dialog">
          <button type="submit" className={OUTLINE_BUTTON}>
            {texts.done}
          </button>
        </form>
        <DeleteDataButton>{texts.deleteData}</DeleteDataButton>
      </div>
    </dialog>
  );
}
