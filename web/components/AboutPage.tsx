import { Landing } from "@/components/Landing";
import { ABOUT_PAGE, type Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Page about the product for every visitor. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <Landing locale={locale} isSignedIn={session !== null} page={ABOUT_PAGE} />
  );
}
