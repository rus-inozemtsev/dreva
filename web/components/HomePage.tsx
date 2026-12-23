/**
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import { connection } from "next/server";
import { Landing } from "@/components/Landing";
import type { Locale } from "@/lib/locales";

/** Home page of the website. The addresses are read when a visitor opens it. */
export async function HomePage({ locale }: { locale: Locale }) {
  await connection();
  return (
    <div lang={locale}>
      <Landing locale={locale} />
    </div>
  );
}
