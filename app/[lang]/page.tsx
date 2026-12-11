import { pageLang } from "@/lib/i18n-server";
import { Compat } from "@/components/Compat";
import { Contact } from "@/components/Contact";
import { ControllerCheck } from "@/components/ControllerCheck";
import { Faq } from "@/components/Faq";
import { Features } from "@/components/Features";
import { NAV } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Performance } from "@/components/Performance";
import { Platforms } from "@/components/Platforms";
import { RailToc } from "@/components/RailToc";
import { SectionHead } from "@/components/SectionHead";
import { SiteShell } from "@/components/SiteShell";
import { Spotlight } from "@/components/Spotlight";
import { TryOpenDoo } from "@/components/TryOpenDoo";
import type { Metadata } from "next";
import { GuideLinks } from "@/components/GuideLinks";
import { LangProvider } from "@/components/lang";
import { SINCE, getLatestRelease, hasFeature } from "@/lib/github";
import { LIST_PAGE, MODELS, type Rating } from "@/lib/models";
import { getPad } from "@/lib/pads";
import { homeJsonLd, jsonLdScript, pageMeta } from "@/lib/seo";
import { clientMessages } from "@/messages";

/** What the controller list needs before its data loads: its first page and the counts. */
function listSummary() {
  const ratingCounts: Partial<Record<Rating, number>> = {};
  const familyCounts: Record<string, number> = {};
  for (const m of MODELS) {
    ratingCounts[m.rating] = (ratingCounts[m.rating] ?? 0) + 1;
    familyCounts[m.family] = (familyCounts[m.family] ?? 0) + 1;
  }
  // The first page is only shown, not searched: a search waits for the whole list.
  const first = MODELS.slice(0, LIST_PAGE).map((m) => ({ ...m, haystack: "" }));
  return { first, total: MODELS.length, ratingCounts, familyCounts };
}

export const revalidate = false;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang, m } = await pageLang(params);
  const { meta } = m.home;
  return pageMeta(lang, "/", meta.title, meta.description);
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang, m: all } = await pageLang(params);
  const release = await getLatestRelease();
  const appReports = hasFeature(release?.version, SINCE.reports);
  const appMapping = hasFeature(release?.version, SINCE.mapping);
  const m = all.home;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd(lang, release, appReports, appMapping)) }} />
      <SiteShell request={{ appReports }}>
        {/* The home page's client components read its text with useT(); other pages carry only common. */}
        <LangProvider lang={lang} messages={clientMessages(lang)}>
          <RailToc items={NAV} />
          <Spotlight />

          <main id="main">
            <Hero release={release} />

            <section id="check" aria-labelledby="check-title" className="wrap pt-24 sm:pt-32">
              <SectionHead id="check-title" title={m.check.title} />
              <div className="mt-12">
                <ControllerCheck xbox={getPad("xbox")} />
              </div>
            </section>

            <Features />
            <Performance />

            <section id="controllers" aria-labelledby="controllers-title" className="wrap py-20 sm:py-24">
              <SectionHead id="controllers-title" title={m.controllers.title} />
              <div className="mt-12">
                <Compat {...listSummary()} />
              </div>
              <GuideLinks />
            </section>

            <Platforms release={release} />
            <Faq appReports={appReports} appMapping={appMapping} />
            <Contact />
          </main>
          <TryOpenDoo lang={lang} label={m.opendoo} />
        </LangProvider>
      </SiteShell>
    </>
  );
}
