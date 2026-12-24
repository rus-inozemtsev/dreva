/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components#interleaving-server-and-client-components
 */
import { AccountButton } from "@/components/AccountButton";
import { AccountMenu } from "@/components/AccountMenu";
import { BackButton } from "@/components/BackButton";
import { BottomBar } from "@/components/BottomBar";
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
import { StageMessage } from "@/components/StageMessage";
import { TextsProvider } from "@/components/TextsProvider";
import { UpdateNotice } from "@/components/UpdateNotice";
import { WorkStart } from "@/components/WorkStart";
import type { Visitor } from "@/lib/account";
import { appMessages } from "@/lib/app-messages";
import { DOWNLOAD_URL } from "@/lib/download";
import { INSTALL_STEPS } from "@/lib/element-ids";
import type { Locale } from "@/lib/locales";
import { TEXT_BUTTON } from "@/lib/styles";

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
      <div className="group flex h-dvh pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm max-md:flex-col md:pb-[env(safe-area-inset-bottom)]">
        <Sidebar visitor={visitor} texts={texts} />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-line max-md:hidden max-md:content-open:flex md:my-2 md:mr-2 md:rounded-panel md:border md:bg-panel">
          <FileView
            slots={{
              start: <BackButton label={texts.notes} />,
              end: (
                <>
                  <a
                    href={DOWNLOAD_URL}
                    className={`mx-2 shrink-0 text-sm! whitespace-nowrap max-md:hidden ${TEXT_BUTTON}`}
                  >
                    {texts.download}
                  </a>
                  <span className="flex shrink-0 md:hidden file-open:hidden">
                    <AccountButton visitor={visitor} isCompact />
                  </span>
                </>
              ),
            }}
            empty={<EmptyState text={texts.emptyTitle} texts={texts} />}
            closed={<EmptyState text={texts.empty} texts={texts} />}
            blocked={<StageMessage />}
          />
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
