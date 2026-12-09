// The sitemap's URLs whose <lastmod> changed since the last IndexNow run, for .github/workflows/indexnow.yml.
//
//   node scripts/indexnow-changed.mjs sitemap.xml previous.tsv next.tsv
//
// Prints the URLs to submit, one per line: every URL when previous.tsv doesn't exist (the first run,
// or the cache expired), else the new ones and those whose lastmod moved. Writes every URL and its
// lastmod to next.tsv, for the next run.

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [sitemapFile, previousFile, nextFile] = process.argv.slice(2);
if (!sitemapFile || !previousFile || !nextFile) {
  console.error("usage: indexnow-changed.mjs sitemap.xml previous.tsv next.tsv");
  process.exit(2);
}

const xml = readFileSync(sitemapFile, "utf8");
const now = new Map();
for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
  if (loc) now.set(loc, block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "");
}
if (!now.size) {
  console.error("no <url> in the sitemap");
  process.exit(1);
}

const before = new Map();
if (existsSync(previousFile)) {
  for (const line of readFileSync(previousFile, "utf8").split("\n")) {
    const [url, lastmod = ""] = line.split("\t");
    if (url) before.set(url, lastmod);
  }
}

const changed = before.size ? [...now].filter(([url, lastmod]) => before.get(url) !== lastmod).map(([url]) => url) : [...now.keys()];
writeFileSync(nextFile, [...now].map(([url, lastmod]) => `${url}\t${lastmod}`).join("\n") + "\n");
if (changed.length) console.log(changed.join("\n"));
console.error(`${now.size} URLs in the sitemap, ${changed.length} to submit${before.size ? "" : " (no previous run)"}`);
