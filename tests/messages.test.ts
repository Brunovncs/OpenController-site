import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HELP_SLUGS, helpLinks } from "@/lib/help";
import { LANGS } from "@/lib/routes";
import { MESSAGES } from "@/messages";

/**
 * The messages drawn with rich() from lib/text.tsx, and the tags each call knows. A tag the call
 * doesn't know shows as plain text on the page, and a tag in a message drawn without rich() shows
 * as "<a>", so both fail here. `*` stands for any key or index. Add a line when a new rich() call
 * draws a message.
 */
const HELP_TAGS = Object.keys(helpLinks("en"));
const RICH: Record<string, string[]> = {
  // app/[lang]/help/[slug]/page.tsx
  "help.articles.*.answer": HELP_TAGS,
  "help.articles.*.steps.*": HELP_TAGS,
  "help.articles.*.sections.*.p.*": HELP_TAGS,
  // app/[lang]/controllers/[slug]/page.tsx and controllers/page.tsx
  "guides.page.faq": ["a"],
  "guides.page.missing": ["a"],
  "guides.index.intro": ["a"],
  // app/[lang]/changelog/page.tsx
  "guides.changelog.offlineLink": ["a"],
  // app/[lang]/code-signing/page.tsx
  "guides.codeSigning.sections.*.p": ["signpath", "foundation", "dev", "repo"],
  // components/Compat.tsx, ControllerCheck.tsx and FamilyFacts.tsx
  "compat.missing": ["a"],
  "check.unknown": ["a"],
  "compat.detail.extras": ["k"],
  "compat.detail.motion": ["k"],
  "compat.detail.light": ["k"],
  "compat.detail.touchpad": ["k"],
  // components/FaqList.tsx, Footer.tsx and MemoryBars.tsx
  "home.faq.items.*.a": ["a"],
  "home.faq.ask": ["a"],
  "home.footer.official": ["a"],
  "home.footer.madeBy": ["a"],
  "home.performance.bars.closed": ["b"],
  // components/Download.tsx
  "home.download.verify": ["c"],
  "home.download.winget": ["c"],
};

function strings(value: unknown, path: string[] = []): [string[], string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, [...path, String(i)]));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, [...path, k]));
  return [];
}

function matches(pattern: string, path: string[]): boolean {
  const p = pattern.split(".");
  return p.length === path.length && p.every((s, i) => s === "*" || s === path[i]);
}

describe.each(LANGS)("tags in %s", (lang) => {
  const all = strings(MESSAGES[lang]);

  it("every rich() message is there", () => {
    for (const pattern of Object.keys(RICH)) expect(all.some(([p]) => matches(pattern, p)), pattern).toBe(true);
  });

  it("uses only tags its renderer knows, each closed", () => {
    const wrong: string[] = [];
    for (const [path, text] of all) {
      const known = Object.entries(RICH).find(([pattern]) => matches(pattern, path))?.[1] ?? [];
      const where = path.join(".");
      for (const m of text.matchAll(/<(\w+)>(.*?)<\/\1>/g)) if (!known.includes(m[1])) wrong.push(`${where}: <${m[1]}>`);
      const left = text.replace(/<(\w+)>(.*?)<\/\1>/g, "$2").match(/<\/?\w+>/g);
      if (left) wrong.push(`${where}: unpaired ${left.join(" ")}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe.each(LANGS)("help articles in %s", (lang) => {
  const articles = MESSAGES[lang].help.articles;

  it("has every slug of lib/help.ts", () => {
    expect(Object.keys(articles).sort()).toEqual([...HELP_SLUGS].sort());
  });

  it("relates only to articles that exist", () => {
    for (const [slug, a] of Object.entries(articles)) {
      for (const r of a.related) {
        expect(HELP_SLUGS, `${slug} relates to ${r}`).toContain(r);
        expect(r, `${slug} relates to itself`).not.toBe(slug);
      }
    }
  });
});

describe("punctuation", () => {
  function files(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
  }

  it("has no em or en dash in messages/", () => {
    const found: string[] = [];
    for (const f of files("messages")) {
      readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/[–—]/.test(line)) found.push(`${f}:${i + 1}: ${line.trim().slice(0, 80)}`);
        });
    }
    expect(found).toEqual([]);
  });
});

describe("dates", () => {
  const today = new Date().toISOString().slice(0, 10);
  const valid = (d: string | undefined) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && d <= today;
  type Copies = Record<string, { updated?: string }>;

  it("every English help article and controller page has one", () => {
    const en = MESSAGES.en;
    for (const [slug, a] of Object.entries(en.help.articles)) expect(valid(a.updated), `help ${slug}: ${a.updated}`).toBe(true);
    for (const [slug, c] of Object.entries(en.guides.copy as Copies)) expect(valid(c.updated), `guide ${slug}: ${c.updated}`).toBe(true);
    expect(valid(en.guides.updated), `guides: ${en.guides.updated}`).toBe(true);
  });

  it.each(LANGS.filter((l) => l !== "en"))("%s sets its own only when newer than English", (lang) => {
    const en = MESSAGES.en;
    const m = MESSAGES[lang];
    const wrong: string[] = [];
    const check = (where: string, own: string | undefined, english: string | undefined) => {
      if (own !== undefined && !(valid(own) && own > (english ?? ""))) wrong.push(`${where}: ${own}`);
    };
    for (const [slug, a] of Object.entries(m.help.articles)) check(`help ${slug}`, a.updated, en.help.articles[slug as keyof typeof en.help.articles].updated);
    for (const [slug, c] of Object.entries(m.guides.copy as Copies)) check(`guide ${slug}`, c.updated, (en.guides.copy as Copies)[slug]?.updated);
    check("guides", m.guides.updated, en.guides.updated);
    expect(wrong).toEqual([]);
  });
});
