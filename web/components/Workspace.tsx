/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components#interleaving-server-and-client-components
 */
import { AccountGate } from "@/components/AccountGate";
import { AccountMenu } from "@/components/AccountMenu";
import { AccountName } from "@/components/AccountName";
import { BackButton } from "@/components/BackButton";
import { BottomBar } from "@/components/BottomBar";
import { Brand } from "@/components/Brand";
import { EmptyState } from "@/components/EmptyState";
import { FileView } from "@/components/FileView";
import { FolderForm } from "@/components/FolderForm";
import { InstallSteps } from "@/components/InstallSteps";
import { Keyboard } from "@/components/Keyboard";
import { Notices } from "@/components/Notices";
import { PlaceMenu } from "@/components/PlaceMenu";
import { Question } from "@/components/Question";
import { SettingsDialog } from "@/components/SettingsDialog";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { Sidebar } from "@/components/Sidebar";
import { StudioLink } from "@/components/StudioLink";
import { TextsProvider } from "@/components/TextsProvider";
import { UpdateNotice } from "@/components/UpdateNotice";
import { WorkStart } from "@/components/WorkStart";
import type { Visitor } from "@/lib/account";
import { appMessages } from "@/lib/app-messages";
import { DOWNLOAD_URL } from "@/lib/download";
import { ACCOUNT_MENU, INSTALL_STEPS } from "@/lib/element-ids";
import { APP_PATH, type Locale, SIGN_IN_PATH } from "@/lib/locales";
import { TEXT_BUTTON, TOOL_BUTTON } from "@/lib/styles";

/** Properties of the working part. */
interface WorkspaceProps {
  locale: Locale;
  visitor: Visitor;
}

/** Working part. The parts that change in the browser are separate client components. */
export function Workspace({ locale, visitor }: WorkspaceProps) {
  const texts = appMessages[locale];
  return (
    <TextsProvider texts={texts}>
      <div className="group grid h-dvh grid-cols-[1fr_auto] grid-rows-[auto_1fr_auto] text-sm md:grid-cols-[var(--spacing-sidebar)_1fr] md:grid-rows-[auto_1fr]">
        <div className="flex h-[calc(var(--spacing-bar)+env(safe-area-inset-top))] items-center border-line pt-[env(safe-area-inset-top)] pl-[calc(env(safe-area-inset-left)+1rem)] max-md:border-b md:border-r md:bg-hover/40">
          <span className="inline-flex items-center gap-2 max-md:file-open:hidden">
            <a href={APP_PATH}>
              <Brand />
            </a>
            <StudioLink locale={locale} />
          </span>
          <BackButton label={texts.notes} />
        </div>
        <header className="flex items-center justify-end gap-3 border-b border-line pt-[env(safe-area-inset-top)] pr-[calc(env(safe-area-inset-right)+1rem)]">
          <a
            href={DOWNLOAD_URL}
            className={`text-sm! max-md:hidden ${TEXT_BUTTON}`}
          >
            {texts.download}
          </a>
          <AccountGate visitor={visitor} audience="guest">
            <a
              href={SIGN_IN_PATH}
              className={`text-sm! relative after:absolute after:-inset-3 ${TEXT_BUTTON}`}
            >
              {texts.signIn}
            </a>
          </AccountGate>
          <button
            type="button"
            popoverTarget={ACCOUNT_MENU}
            className={`max-w-56 pointer-coarse:min-w-touch pointer-coarse:justify-center ${TOOL_BUTTON}`}
          >
            <AccountName visitor={visitor} label={texts.menu} />
          </button>
        </header>
        <Sidebar texts={texts} />
        <main className="col-span-full hidden min-h-0 min-w-0 overflow-y-auto overscroll-contain content-open:block md:col-span-1 md:block">
          <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 py-6 sm:px-8">
            <FileView
              empty={<EmptyState text={texts.emptyTitle} texts={texts} />}
              closed={<EmptyState text={texts.empty} texts={texts} />}
            />
          </div>
        </main>
        <BottomBar texts={texts} />
      </div>
      <PlaceMenu texts={texts} />
      <AccountMenu locale={locale} visitor={visitor} texts={texts} />
      <SettingsDialog visitor={visitor} texts={texts} />
      <ShortcutsDialog texts={texts} />
      <InstallSteps
        id={INSTALL_STEPS.phone}
        title={texts.install}
        steps={texts.installPhone}
        done={texts.done}
      />
      <InstallSteps
        id={INSTALL_STEPS.mac}
        title={texts.install}
        steps={[texts.installMac]}
        done={texts.done}
      />
      <FolderForm />
      <Question />
      <Notices />
      <UpdateNotice
        locale={locale}
        text={texts.updateReady}
        action={texts.update}
      />
      <Keyboard />
      <WorkStart visitor={visitor} />
    </TextsProvider>
  );
}
