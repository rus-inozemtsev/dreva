/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { AccountGate } from "@/components/AccountGate";
import { ActionButton } from "@/components/ActionButton";
import { InstallButton } from "@/components/InstallButton";
import { LanguageButtons } from "@/components/LanguageButtons";
import { SignOutButton } from "@/components/SignOutButton";
import type { Visitor } from "@/lib/account";
import type { AppMessages } from "@/lib/app-messages";
import { DOCS_URLS } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { ACCOUNT_MENU } from "@/lib/element-ids";
import { ACCOUNT_PATH, type Locale, localePath } from "@/lib/locales";
import { MENU, MENU_ITEM } from "@/lib/styles";

/** Properties of the menu. */
interface AccountMenuProps {
  locale: Locale;
  visitor: Visitor;
  texts: AppMessages;
}

/** Menu with the account, the settings, the installation, the documentation and the languages. */
export function AccountMenu({ locale, visitor, texts }: AccountMenuProps) {
  return (
    <div
      id={ACCOUNT_MENU}
      popover="auto"
      aria-label={texts.menu}
      className={`fixed inset-auto top-[calc(env(safe-area-inset-top)+3.25rem)] right-[calc(env(safe-area-inset-right)+1rem)] w-max min-w-52 ${MENU}`}
    >
      <AccountGate visitor={visitor} audience="user">
        <a href={ACCOUNT_PATH} className={MENU_ITEM}>
          {texts.account}
        </a>
      </AccountGate>
      <ActionButton action="openSettings" className={MENU_ITEM}>
        {texts.settings}
      </ActionButton>
      <a href={DOWNLOAD_URL} className={`max-md:hidden ${MENU_ITEM}`}>
        {texts.download}
      </a>
      <InstallButton label={texts.install} />
      <a href={DOCS_URLS[locale]} className={MENU_ITEM}>
        {texts.docs}
      </a>
      <a href={localePath(locale)} className={MENU_ITEM}>
        {texts.about}
      </a>
      <AccountGate visitor={visitor} audience="user">
        <SignOutButton page={localePath(locale)} className={MENU_ITEM}>
          {texts.signOut}
        </SignOutButton>
      </AccountGate>
      <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
        <LanguageButtons current={locale} label={texts.languages} />
      </div>
    </div>
  );
}
