import type { MetadataRoute } from "next";
import { getLatestRelease } from "@/lib/github";
import { GUIDES, guidePath, guideUpdated } from "@/lib/guides";
import { HELP_SLUGS, helpPath, helpUpdated, newest } from "@/lib/help";
import { absUrl, languages, LANGS, type Lang } from "@/lib/i18n";
import { PAGES } from "@/lib/routes";
import { MESSAGES } from "@/messages";

export const revalidate = false;

/** A page, and when it last changed in a language: "YYYY-MM-DD", or the release's time. */
type Entry = { path: string; updated: (lang: Lang) => string | undefined };

/**
 * Every page in every language, each listing the others through hreflang alternates. The date is
 * when the page's text last changed (`updated` in messages/en/help.ts and guides.ts); only the home
 * page and the changelog, which show the latest version, change with each release.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const release = await getLatestRelease();
  const released = () => release?.publishedAt ?? undefined;
  const dated: Record<string, Entry[]> = {
    "/": [{ path: "/", updated: released }],
    "/changelog": [{ path: "/changelog", updated: released }],
    "/code-signing": [{ path: "/code-signing", updated: () => MESSAGES.en.guides.codeSigning.updated }],
    "/controllers": [{ path: "/controllers", updated: (l) => newest(...GUIDES.map((g) => guideUpdated(g, l))) }],
    "/controllers/:slug": GUIDES.map((g) => ({ path: guidePath(g), updated: (l: Lang) => guideUpdated(g, l) })),
    "/help": [{ path: "/help", updated: (l) => newest(...HELP_SLUGS.map((s) => helpUpdated(s, l))) }],
    "/help/:slug": HELP_SLUGS.map((s) => ({ path: helpPath(s), updated: (l: Lang) => helpUpdated(s, l) })),
  };
  return PAGES.flatMap(({ path, priority }) =>
    dated[path].flatMap((e) =>
      LANGS.map((lang) => ({
        url: absUrl(lang, e.path),
        lastModified: e.updated(lang),
        changeFrequency: "weekly" as const,
        priority,
        alternates: { languages: languages(e.path, true) },
      })),
    ),
  );
}
