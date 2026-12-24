/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Footer } from "@/components/Footer";
import { Illustration } from "@/components/Illustration";
import { Scene } from "@/components/Scene";
import { SiteHeader } from "@/components/SiteHeader";
import { DOWNLOAD_URL } from "@/lib/download";
import { findLeaves } from "@/lib/leaves";
import { appLink, type Locale } from "@/lib/locales";
import { type Messages, messages } from "@/lib/messages";
import { PAGES, TREE } from "@/lib/scene";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
}

/** Size of the tree. On a wide screen its crown goes over the edge of the column. */
const TREE_SIZE = "w-95 max-w-none sm:w-114 md:w-95 lg:w-133 xl:w-152";

/** Leaves of the tree. */
const LEAVES = findLeaves(TREE);

/** Number of the advantages that stand next to the tree. */
const COMMON_COUNT = 4;

/** Properties of an advantage. */
interface FeatureProps {
  feature: Messages["features"][number];
}

/** Advantage with a small picture. */
function Feature({ feature }: FeatureProps) {
  return (
    <li className="grid grid-cols-[auto_1fr] content-start gap-x-4 border-t border-brand-line pt-4 pb-8 sm:grid-rows-[auto_1fr] sm:gap-x-6">
      <Illustration
        name={feature.illustration}
        className="size-16 sm:row-span-2 sm:size-18"
      />
      <h2 className="self-end text-xl">{feature.title}</h2>
      <p className="col-span-2 mt-2 sm:col-span-1 sm:mt-1">{feature.text}</p>
    </li>
  );
}

/**
 * Page about the product. The main button opens the working part.
 *
 * - shows the common advantages next to the tree
 * - shows the main advantage of the product larger than the others
 * - shows the rest in two equal columns
 */
export function Landing({ locale }: LandingProps) {
  const texts = messages[locale];
  const [main, ...others] = texts.features.slice(COMMON_COUNT);
  return (
    <div className="overflow-x-clip">
      <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
        <SiteHeader locale={locale} />
        <main className="flex-1 py-16">
          <div className="grid gap-x-10 gap-y-16 md:grid-cols-[1fr_16rem] lg:grid-cols-[1fr_25rem] *:min-w-0">
            <section>
              <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
                {texts.headline}
              </h1>
              <p className="mt-4 text-xl">{texts.lead}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={appLink(locale)}
                  className="ui-button ui-button-brand ui-page-size"
                >
                  <span className="signed-in:hidden">{texts.start}</span>
                  <span className="hidden signed-in:inline">{texts.open}</span>
                </a>
                <a
                  href={DOWNLOAD_URL}
                  className={`hidden sm:inline ${TEXT_BUTTON}`}
                >
                  {texts.download}
                </a>
              </div>
            </section>
            <div className="md:row-span-2">
              <Scene
                rows={TREE}
                className={TREE_SIZE}
                label={texts.ornament}
                leaves={LEAVES}
              />
            </div>
            <ul className="border-b border-brand-line">
              {texts.features.slice(0, COMMON_COUNT).map((feature) => (
                <Feature key={feature.illustration} feature={feature} />
              ))}
            </ul>
          </div>
          <section className="grid gap-x-12 gap-y-6 py-16 md:grid-cols-2 md:items-center">
            <Scene rows={PAGES} className="w-60 lg:w-80" />
            <div>
              <h2 className="text-3xl sm:text-4xl">{main.title}</h2>
              <p className="mt-3 text-xl">{main.text}</p>
            </div>
          </section>
          <ul className="grid gap-x-12 md:grid-cols-2">
            {others.map((feature) => (
              <Feature key={feature.illustration} feature={feature} />
            ))}
          </ul>
        </main>
        <Footer locale={locale} />
      </div>
    </div>
  );
}
