import { Landing } from "@/components/Landing";
import { ABOUT_PAGE, type Locale } from "@/lib/locales";
import { getAccount } from "@/lib/session";

/** Page about the product for every visitor. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const account = await getAccount();
  return (
    <Landing locale={locale} isSignedIn={account !== null} page={ABOUT_PAGE} />
  );
}
