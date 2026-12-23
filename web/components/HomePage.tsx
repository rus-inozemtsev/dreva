import { Landing } from "@/components/Landing";
import { Workspace } from "@/components/Workspace";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Home page: the notes of a signed-in visitor, or the landing page. */
export async function HomePage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <div lang={locale}>
      {session ? (
        <Workspace
          locale={locale}
          account={session.account}
          initialFolders={session.folders}
          initialNotes={session.notes}
          accountUrl={accountUrl()}
        />
      ) : (
        <Landing locale={locale} />
      )}
    </div>
  );
}
