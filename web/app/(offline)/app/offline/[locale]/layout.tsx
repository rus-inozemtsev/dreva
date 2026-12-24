/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { isLocale, LOCALES } from "@/lib/locales";
import { notFound } from "next/navigation";

export { APP_VIEWPORT as viewport } from "@/lib/metadata";

export const dynamicParams = false;

export const generateStaticParams = () =>
  Object.keys(LOCALES).map((locale) => ({ locale }));

/** Properties of the layout. */
interface LayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function Layout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return (
    <Document isApp locale={locale}>
      {children}
    </Document>
  );
}
