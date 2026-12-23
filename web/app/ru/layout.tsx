/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 */
import type { ReactNode } from "react";
import { Document } from "@/components/Document";

export { viewport } from "@/lib/metadata";

export default function Layout({ children }: { children: ReactNode }) {
  return <Document locale="ru">{children}</Document>;
}
