/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StudioLink } from "@/components/StudioLink";
import { Tree } from "@/components/Tree";
import { DOWNLOAD_URL } from "@/lib/download";
import { authPageUrl } from "@/lib/env";
import { type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Properties of the landing page. */
interface LandingProps {
  locale: Locale;
  isSignedIn: boolean;
  /** Path of the page without the prefix of a language. */
  page?: string;
}

/** Page about the product. A signed-in visitor gets a link to the notes instead of the sign-in. */
export function Landing({ locale, isSignedIn, page }: LandingProps) {
  const texts = messages[locale];
  const home = localePath(locale);
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto inline-flex items-center gap-2">
          <Brand />
          <StudioLink locale={locale} />
        </span>
        <LanguageSwitcher
          current={locale}
          label={texts.languages}
          page={page}
        />
        <a
          href={isSignedIn ? home : authPageUrl(locale, "/sign-in")}
          className={TEXT_BUTTON}
        >
          {isSignedIn ? texts.openNotes : texts.signIn}
        </a>
      </header>
      <main className="flex flex-1 flex-col justify-center gap-16 py-14">
        <section className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight">
              {texts.headline}
            </h1>
            <p className="max-w-xl text-xl">{texts.lead}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={DOWNLOAD_URL} className={PRIMARY_BUTTON}>
                {texts.download}
              </a>
              <a
                href={isSignedIn ? home : authPageUrl(locale, "/sign-up")}
                className={TEXT_BUTTON}
              >
                {isSignedIn ? texts.openNotes : texts.start}
              </a>
            </div>
          </div>
          <Tree
            className="order-first size-40 md:order-none md:size-72"
            label={texts.ornament}
            isAnimated
          />
        </section>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {texts.features.map(({ title, text }) => (
            <li
              key={title}
              className="border-t border-line pt-4 sm:first:col-span-2"
            >
              <h2 className="text-xl">{title}</h2>
              <p className="mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
