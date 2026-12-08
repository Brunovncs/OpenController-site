/** What the statistics count: the `type` column of `events` in supabase/schema.sql. */

/** What a page sends to app/api/e (lib/track.ts). */
export const PAGE_EVENTS = ["view", "leave", "click", "search", "test", "funnel"] as const;
export type PageEvent = (typeof PAGE_EVENTS)[number];

/** What the server records itself (recordServer in lib/analytics.ts): the forms' outcome and the app's reports. */
export type ServerEvent = "funnel" | "app_report";

export function isPageEvent(v: unknown): v is PageEvent {
  return typeof v === "string" && (PAGE_EVENTS as readonly string[]).includes(v);
}
