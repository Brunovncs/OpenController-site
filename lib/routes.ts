/*
 * The languages and the pages every language has, in one place for next.config.ts (which imports
 * this file by relative path, so it imports nothing itself), lib/i18n.ts, lib/boot.ts and the sitemap.
 */

/** English first: it has no prefix and is the fallback for crawlers and unknown languages. */
export const LANGS = ["en", "pt", "es", "fr", "ja", "zh"] as const;
export type Lang = (typeof LANGS)[number];

/** The languages under their own prefix ("/pt", "/es", ...). */
export const OTHER_LANGS = LANGS.filter((l) => l !== "en");

/** Cookie the language menu writes; next.config.ts redirects by it, then by Accept-Language. */
export const LANG_COOKIE = "oc-lang";

/**
 * Every page each language has, with its priority in the sitemap. A `:slug` page stands for one
 * page per guide or help article.
 */
export const PAGES = [
  { path: "/", priority: 1 },
  { path: "/controllers", priority: 0.8 },
  { path: "/controllers/:slug", priority: 0.6 },
  { path: "/changelog", priority: 0.5 },
  { path: "/code-signing", priority: 0.3 },
  { path: "/help", priority: 0.7 },
  { path: "/help/:slug", priority: 0.7 },
] as const;
