import { Workspace } from "@/components/Workspace";
import { appLocale } from "@/lib/app-locale";
import { appMetadata } from "@/lib/metadata";
import { getVisitor } from "@/lib/session";

export const generateMetadata = async () => appMetadata(await appLocale());

/** Working part. A visitor without a session works with the notes of the browser. */
export default async function Page() {
  return <Workspace locale={await appLocale()} visitor={await getVisitor()} />;
}
