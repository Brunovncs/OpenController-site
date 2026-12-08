/**
 * What the /admin RPCs in supabase/schema.sql return. Types only, so the dashboard's client parts
 * can share them without reaching lib/db.ts.
 */

export type CountryRow = { key: string; visitors: number; downloaders?: number; mins?: number | null };
export type CityRow = { country: string; city: string | null; lat: number | null; lon: number | null; visitors: number; downloaders: number; mins: number | null };

type Reach = { visitors: number; downloaders: number };
export type Bucket = { t: string; visitors: number; views: number; downloads: number };
type Keyed = { key: string; visitors: number };

/** admin_stats: everything for the period picked. */
export type Stats = {
  totals: { visitors: number; views: number; downloads: number; downloaders: number; testers: number; searches: number; appReports: number };
  unit: "hour" | "day";
  timeline: Bucket[];
  hours: { h: number; visitors: number; views: number }[];
  recent: { at: string; path: string; source: string; ref_host: string | null; campaign: string | null; country: string | null; city?: string | null; device: string | null }[];
  places?: CityRow[];
  sources: { source: string; visitors: number; downloaders: number; testers: number }[];
  referrers: ({ host: string } & Reach)[];
  campaigns: ({ source: string; medium: string | null; campaign: string | null } & Reach)[];
  landing: ({ path: string } & Reach)[];
  pages: { path: string; views: number; visitors: number; secs: number | null; scroll: number | null }[];
  clicks: { name: string; label: string | null; n: number; visitors: number }[];
  searches: { name: string; query: string; n: number; empty: number }[];
  tests: { name: string; label: string | null; visitors: number }[];
  funnels: { name: string; label: string | null; n: number; visitors: number }[];
  appReports: { version: string; system: string; n: number }[];
  countries: CountryRow[];
  systems: Keyed[];
  devices: Keyed[];
  browsers: Keyed[];
  langs: Keyed[];
  bots: { bot: string; hits: number; pages: number; last: string }[];
  botPages: { bot: string; path: string; hits: number }[];
};

/** admin_compare: the period just before, only what the trends and signals compare. */
export type Compare = {
  totals: { visitors: number; downloaders: number; testers: number; searches: number; appReports: number };
  sources: { source: string; visitors: number }[];
  /** Country codes with at least one visitor. */
  countries: string[];
};

/** admin_live: the "now" strip, whatever the period. Minutes since the last view or download, null if none in two days. */
export type Live = { now5: number; now30: number; hour: number; today: number; yesterday: number; downloadsToday: number; lastView: number | null; lastDownload: number | null };
