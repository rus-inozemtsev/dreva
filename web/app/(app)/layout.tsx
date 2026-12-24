/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#creating-multiple-root-layouts
 */
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { appLocale } from "@/lib/app-locale";

export { APP_VIEWPORT as viewport } from "@/lib/metadata";

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <Document isApp locale={await appLocale()}>
      {children}
    </Document>
  );
}
