/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  return legalMetadata("en", (await params).slug);
}

export default async function Page({ params }: PageProps) {
  return <LegalPage locale="en" slug={(await params).slug} />;
}
