/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_SLUGS } from "@/lib/legal";
import { legalMetadata } from "@/lib/metadata";

/** Properties of the page. */
interface PageProps {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = () => LEGAL_SLUGS.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps) {
  return legalMetadata("ru", (await params).slug);
}

export default async function Page({ params }: PageProps) {
  return <LegalPage locale="ru" slug={(await params).slug} />;
}
