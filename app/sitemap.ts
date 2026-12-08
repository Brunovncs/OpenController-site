import type { MetadataRoute } from "next";
import { getLatestRelease } from "@/lib/github";
import { GUIDES, guidePath } from "@/lib/guides";
import { HELP_SLUGS, helpPath } from "@/lib/help";
import { absUrl, languages, LANGS } from "@/lib/i18n";
import { PAGES } from "@/lib/routes";

export const revalidate = false;

/** Every page in every language, each listing the others through hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const release = await getLatestRelease();
  // The pages follow the app: they change when a version comes out.
  const lastModified = release?.publishedAt ? new Date(release.publishedAt) : undefined;
  const slugs: Record<string, string[]> = { "/controllers/:slug": GUIDES.map(guidePath), "/help/:slug": HELP_SLUGS.map(helpPath) };
  const paths = PAGES.flatMap(({ path, priority }) => (slugs[path] ?? [path]).map((p) => ({ path: p, priority })));
  return paths.flatMap(({ path, priority }) =>
    LANGS.map((lang) => ({
      url: absUrl(lang, path),
      lastModified,
      changeFrequency: "weekly" as const,
      priority,
      alternates: { languages: languages(path, true) },
    })),
  );
}
