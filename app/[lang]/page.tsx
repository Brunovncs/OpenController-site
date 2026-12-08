import { pageLang } from "@/lib/i18n-server";
import { Compat } from "@/components/Compat";
import { Contact } from "@/components/Contact";
import { RequestDialog } from "@/components/RequestDialog";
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
import type { Metadata } from "next";
import { GuideLinks } from "@/components/GuideLinks";
import { SINCE, getLatestRelease, hasFeature } from "@/lib/github";
import { homeJsonLd, jsonLdScript, pageMeta } from "@/lib/seo";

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
      <SiteShell>
        <RailToc items={NAV} />
        <Spotlight />

        <main id="main">
          <Hero release={release} />

          <section id="check" aria-labelledby="check-title" className="wrap pt-24 sm:pt-32">
            <SectionHead id="check-title" title={m.check.title} />
            <div className="mt-12">
              <ControllerCheck />
            </div>
          </section>

          <Features />
          <Performance />

          <section id="controllers" aria-labelledby="controllers-title" className="wrap py-20 sm:py-24">
            <SectionHead id="controllers-title" title={m.controllers.title} />
            <div className="mt-12">
              <Compat />
            </div>
            <GuideLinks />
          </section>

          <Platforms release={release} />
          <Faq appReports={appReports} appMapping={appMapping} />
          <Contact />
        </main>
        <RequestDialog appReports={appReports} />
      </SiteShell>
    </>
  );
}
