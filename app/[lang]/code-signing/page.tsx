import { pageLang } from "@/lib/i18n-server";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";
import { TextLink } from "@/components/TextLink";
import { pageMeta } from "@/lib/seo";
import { REPO_URL, SIGNING_LIVE } from "@/lib/site";
import { rich } from "@/lib/text";

export const revalidate = false;

/** Where each tag in the policy's text leads. The SignPath Foundation's terms ask for these links. */
const LINKS: Record<string, string> = {
  signpath: "https://about.signpath.io",
  foundation: "https://signpath.org",
  dev: "https://github.com/Brunovncs",
  repo: REPO_URL,
};

const tags = Object.fromEntries(
  Object.entries(LINKS).map(([tag, href]) => [
    tag,
    (chunk: ReactNode) => (
      <TextLink href={href} external>
        {chunk}
      </TextLink>
    ),
  ]),
);

export async function generateMetadata({ params }: PageProps<"/[lang]/code-signing">): Promise<Metadata> {
  const { lang, m } = await pageLang(params);
  const c = m.guides.codeSigning;
  return pageMeta(lang, "/code-signing", c.metaTitle, c.description);
}

export default async function CodeSigningPage({ params }: PageProps<"/[lang]/code-signing">) {
  const { m } = await pageLang(params);
  const c = m.guides.codeSigning;
  return (
    <SiteShell path="/code-signing">
      <main id="main" className="wrap pb-20">
        <header className="mx-auto max-w-[920px] pb-10 pt-10 sm:pb-12 sm:pt-14">
          <h1 className="display text-balance text-[34px] sm:text-[46px]">{c.title}</h1>
          {SIGNING_LIVE ? null : <p className="mt-5 max-w-[44rem] text-pretty text-[17px] leading-relaxed text-muted">{c.status}</p>}
        </header>
        <div className="mx-auto max-w-[920px] divide-y divide-line border-t border-line">
          {c.sections.map((s) => (
            <section key={s.h} className="grid gap-3 py-8 sm:grid-cols-[14rem_1fr] sm:gap-10">
              <h2 className="text-[19px] font-semibold">{s.h}</h2>
              <p className="max-w-[44rem] text-pretty text-[16px] leading-relaxed text-muted">{rich(s.p, tags)}</p>
            </section>
          ))}
        </div>
      </main>
    </SiteShell>
  );
}
