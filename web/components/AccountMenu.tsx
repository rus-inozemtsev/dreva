/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/env
 */
import { AccountEmail } from "@/components/AccountEmail";
import { AccountGate } from "@/components/AccountGate";
import { ActionButton } from "@/components/ActionButton";
import { InstallButton } from "@/components/InstallButton";
import { LanguageButtons } from "@/components/LanguageButtons";
import { Menu } from "@/components/Menu";
import { MenuKeys } from "@/components/MenuKeys";
import { SignOutButton } from "@/components/SignOutButton";
import { SyncItem } from "@/components/SyncItem";
import type { Visitor } from "@/lib/account";
import type { AppMessages } from "@/lib/app-messages";
import { DOCS_URLS } from "@/lib/docs";
import { DOWNLOAD_URL } from "@/lib/download";
import { ACCOUNT_MENU } from "@/lib/element-ids";
import {
  ACCOUNT_PATH,
  type Locale,
  localePath,
  SIGN_IN_PATH,
} from "@/lib/locales";
import { listKeys } from "@/lib/shortcuts";

/** Properties of the menu. */
interface AccountMenuProps {
  locale: Locale;
  visitor: Visitor;
  texts: AppMessages;
}

/** Menu with the account, the state of the synchronization, the settings, the keys, the documentation, the installation and the languages. */
export function AccountMenu({ locale, visitor, texts }: AccountMenuProps) {
  return (
    <Menu
      id={ACCOUNT_MENU}
      label={texts.account}
      className="w-60 max-md:top-[calc(env(safe-area-inset-top)+3.25rem)] max-md:right-[calc(env(safe-area-inset-right)+0.5rem)] md:bottom-[calc(env(safe-area-inset-bottom)+3.5rem)] md:left-[calc(env(safe-area-inset-left)+0.5rem)]"
    >
      <AccountGate visitor={visitor} audience="user">
        <AccountEmail visitor={visitor} />
        <a href={ACCOUNT_PATH} className="ui-menu-item">
          {texts.account}
        </a>
      </AccountGate>
      <AccountGate visitor={visitor} audience="guest">
        <a href={SIGN_IN_PATH} className="ui-menu-item">
          {texts.signIn}
        </a>
      </AccountGate>
      <hr className="my-1.5 border-line" />
      <SyncItem />
      <ActionButton action="openSettings" className="ui-menu-item">
        {texts.settings}
        <MenuKeys>{listKeys("settings")[0]}</MenuKeys>
      </ActionButton>
      <ActionButton
        action="openShortcuts"
        className="ui-menu-item pointer-coarse:hidden"
      >
        {texts.keyboard}
        <MenuKeys>{listKeys("help")[0]}</MenuKeys>
      </ActionButton>
      <a href={DOCS_URLS[locale]} className="ui-menu-item">
        {texts.docs}
      </a>
      <hr className="my-1.5 border-line" />
      <a href={DOWNLOAD_URL} className="ui-menu-item">
        {texts.download}
      </a>
      <InstallButton label={texts.install} />
      <a href={localePath(locale)} className="ui-menu-item">
        {texts.about}
      </a>
      <AccountGate visitor={visitor} audience="user">
        <SignOutButton page={localePath(locale)} className="ui-menu-item">
          {texts.signOut}
        </SignOutButton>
      </AccountGate>
      <hr className="my-1.5 border-line" />
      <div className="px-3 py-1">
        <LanguageButtons current={locale} label={texts.languages} />
      </div>
    </Menu>
  );
}
