import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArticleSection } from "@/components/ArticleSection";
import { Download } from "@/components/Download";
import { ArrowIcon } from "@/components/icons";
import { SiteShell } from "@/components/SiteShell";
import { TextLink } from "@/components/TextLink";
import { getLatestRelease } from "@/lib/github";
import { HELP_SLUGS, helpLinks, helpPath, isHelpSlug } from "@/lib/help";
import { absUrl, HTML_LANG, LANGS, localePath } from "@/lib/i18n";
import { pageLang } from "@/lib/i18n-server";
import { jsonLdScript, pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { rich, strip } from "@/lib/text";

export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => HELP_SLUGS.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/help/[slug]">): Promise<Metadata> {
  const { lang, slug, m } = await pageLang(params);
  if (!isHelpSlug(slug)) return {};
  const a = m.help.articles[slug];
  return pageMeta(lang, helpPath(slug), a.metaTitle, a.description);
}

export default async function HelpPage({ params }: PageProps<"/[lang]/help/[slug]">) {
  const { lang, slug, m: all } = await pageLang(params);
  if (!isHelpSlug(slug)) notFound();
  const m = all.help;
  const a = m.articles[slug];
  const release = await getLatestRelease();
  const home = localePath(lang);
  const path = helpPath(slug);
  const hrefs = helpLinks(lang);
  const tags = Object.fromEntries(
    Object.entries(hrefs).map(([tag, href]) => [tag, (c: ReactNode) => <TextLink href={href}>{c}</TextLink>]),
  );
  const steps = "steps" in a ? a.steps : null;

  const url = absUrl(lang, path);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": url,
        url,
        headline: a.title,
        description: a.description,
        inLanguage: HTML_LANG[lang],
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#app` },
        ...(release?.publishedAt ? { dateModified: release.publishedAt } : {}),
        author: { "@id": `${SITE_URL}/#author` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "OpenController", item: absUrl(lang) },
          { "@type": "ListItem", position: 2, name: m.ui.help, item: absUrl(lang, "/help") },
          { "@type": "ListItem", position: 3, name: a.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [{ "@type": "Question", name: a.title, acceptedAnswer: { "@type": "Answer", text: strip(a.answer) } }],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <SiteShell path={path}>
        <main id="main" className="wrap pb-16">
          <nav aria-label="Breadcrumb" className="pt-10 text-[13px] text-faint sm:pt-14">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <a href={home} className="hover:text-fg">
                  OpenController
                </a>
              </li>
              <li aria-hidden>/</li>
              <li>
                <a href={localePath(lang, "/help")} className="hover:text-fg">
                  {m.ui.help}
                </a>
              </li>
            </ol>
          </nav>

          <header className="pb-10 pt-6 sm:pb-12">
            <h1 className="display max-w-[48rem] text-balance text-[32px] sm:text-[44px]">{a.title}</h1>
            <p className="mt-5 max-w-[44rem] text-pretty text-[17px] leading-relaxed text-fg/85">{rich(a.answer, tags)}</p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
              <Download release={release} quiet platformsHref={hrefs.download} />
              <a href={hrefs.test} className="btn btn-ghost h-12 justify-center px-5 text-[15px]">
                {m.ui.test}
                <ArrowIcon />
              </a>
            </div>
          </header>

          {steps ? (
            <ArticleSection dense id="steps" title={m.ui.steps}>
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/[0.06] font-mono text-[11.5px] text-muted">{i + 1}</span>
                    <span className="text-fg/90">{rich(s, tags)}</span>
                  </li>
                ))}
              </ol>
            </ArticleSection>
          ) : null}

          {a.sections.map((s, i) => (
            <ArticleSection dense key={i} id={`s${i}`} title={s.h}>
              {s.p.map((p, k) => (
                <p key={k} className={k ? "mt-4" : undefined}>
                  {rich(p, tags)}
                </p>
              ))}
            </ArticleSection>
          ))}

          <ArticleSection dense id="related" title={m.ui.related}>
            <ul className="space-y-2.5">
              {a.related.filter(isHelpSlug).map((r) => (
                <li key={r}>
                  <TextLink href={localePath(lang, helpPath(r))}>{m.articles[r].title}</TextLink>
                </li>
              ))}
            </ul>
          </ArticleSection>
        </main>
      </SiteShell>
    </>
  );
}
