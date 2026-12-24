import { Workspace } from "@/components/Workspace";
import { isLocale } from "@/lib/locales";
import { appMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ locale: string }>;
}

/** Returns the language of the page. */
async function readLocale({ params }: PageProps) {
  const { locale } = await params;
  return isLocale(locale) ? locale : "en";
}

export const generateMetadata = async (props: PageProps) =>
  appMetadata(await readLocale(props));

/** Working part without data of the user. It opens when there is no connection. */
export default async function Page(props: PageProps) {
  return <Workspace locale={await readLocale(props)} visitor="unknown" />;
}
