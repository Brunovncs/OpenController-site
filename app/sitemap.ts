import type { MetadataRoute } from "next";
import { getLatestRelease } from "@/lib/github";
import { GUIDES, guidePath } from "@/lib/guides";
import { HELP_SLUGS, helpPath } from "@/lib/help";
import { absUrl, languages, LANGS } from "@/lib/i18n";

export const revalidate = false;

/** Every page in every language, each listing the others through hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const release = await getLatestRelease();
  // The pages follow the app: they change when a version comes out.
  const lastModified = release?.publishedAt ? new Date(release.publishedAt) : undefined;
  const paths: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/controllers", priority: 0.8 },
    { path: "/changelog", priority: 0.5 },
    { path: "/help", priority: 0.7 },
    ...HELP_SLUGS.map((s) => ({ path: helpPath(s), priority: 0.7 })),
    ...GUIDES.map((g) => ({ path: guidePath(g), priority: 0.6 })),
  ];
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
