/*
 * The controller list's types, search and gamepad ids, without the list itself: client components
 * import this and get the list from /models.json (lib/models-client.ts); the server reads it from
 * lib/models.ts.
 */
import type { GroupId } from "./families";

export type Art = "Offset" | "Symmetric" | "PlayStation" | "Retro" | "JoyCons" | "JoyConLeft" | "JoyConRight" | "Handheld";

/** How sure OpenController is that a model works (`rating.rs` in the app). */
export type Rating = "Verified" | "Compatible" | "Caveats" | "Unsupported";

export type Model = {
  vendor: string;
  product: string;
  name: string;
  family: string;
  art: Art;
  hint: string | null;
  rating: Rating;
  /** A drawing of its own in `data/pads.json`, traced from this model's pictures. */
  drawing: string | null;
  /** Set on a model that copies another's ids: its maker, where the vendor id names another. */
  brand?: string;
  /** The model whose ids it copies, which is what the app sees until its owner picks it. */
  alias_of?: string;
  /** The model listed with the same ids, which the app tells apart from this one by itself. */
  same_ids_as?: string;
};

export type IndexedModel = Omit<Model, "brand"> & {
  id: string;
  /** Unique per row: two models can share an id. */
  key: string;
  brand: string | null;
  group: GroupId;
  haystack: string;
  order: number;
};

/** How many rows the controller list shows at first, and the server renders. */
export const LIST_PAGE = 40;

export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** What a model is searched by besides its own fields: its family's name, short name and id, in English. */
export type FamilyWords = [label: string, short: string, id: string];

/** What /models.json sends (modelsPayload() in lib/models.ts). */
export type ModelsPayload = { words: Record<string, FamilyWords>; models: IndexedModel[] };

/** The text a search looks through: names, brand, family and the ids in any common form. */
export function haystackOf(m: Pick<Model, "name" | "vendor" | "product"> & { brand: string | null | undefined }, [label, short, family]: FamilyWords): string {
  const id = `${m.vendor}:${m.product}`;
  return fold(
    [m.name, m.name.replace(/\s+/g, ""), m.brand ?? "", label, short, family, id, `${m.vendor} ${m.product}`, `${m.vendor}${m.product}`].join(" | "),
  );
}

/** Finds a model by USB ids. What a browser reports is the copied model, so the ids find that one. */
export function makeLookup(models: IndexedModel[]): (vendor: string, product: string) => IndexedModel | null {
  const byId = new Map(models.filter((m) => !m.alias_of && !m.same_ids_as).map((m) => [m.id, m]));
  return (vendor, product) => byId.get(`${vendor.toLowerCase()}:${product.toLowerCase()}`) ?? null;
}

const ID_PAIR = /^([0-9a-f]{4})[\s:._/-]*([0-9a-f]{4})$/;
const ID_ONE = /^[0-9a-f]{4}$/;

/** Filters and ranks models for a query: names, brands, families, or USB ids in any common form. */
export function search(models: IndexedModel[], query: string, group: GroupId | "all"): IndexedModel[] {
  const pool = group === "all" ? models : models.filter((m) => m.group === group);
  const q = fold(query.trim());
  if (!q) return pool;

  const pair = q.replace(/^0x/, "").match(ID_PAIR);
  if (pair) {
    const id = `${pair[1]}:${pair[2]}`;
    const exact = pool.filter((m) => m.id === id);
    if (exact.length) return exact;
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { m: IndexedModel; score: number }[] = [];
  for (const m of pool) {
    if (!tokens.every((t) => m.haystack.includes(t))) continue;
    let score = 0;
    const name = fold(m.name);
    if (ID_ONE.test(q) && (m.product === q || m.vendor === q)) score -= m.product === q ? 200 : 100;
    if (name.startsWith(q)) score -= 50;
    else if (name.includes(q)) score -= 20;
    if (m.brand && fold(m.brand) === tokens[0]) score -= 5;
    scored.push({ m, score });
  }
  scored.sort((a, b) => a.score - b.score || a.m.order - b.m.order);
  return scored.map((s) => s.m);
}

export type ParsedId = { vendor: string; product: string } | null;

/** Reads the USB vendor and product out of a Gamepad API id. Chromium and Firefox write them differently. */
export function parseGamepadId(id: string): ParsedId {
  const chromium = id.match(/Vendor:\s*([0-9a-f]{1,4})\s+Product:\s*([0-9a-f]{1,4})/i);
  const firefox = id.match(/^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i);
  const m = chromium ?? firefox;
  if (!m) return null;
  return { vendor: m[1].toLowerCase().padStart(4, "0"), product: m[2].toLowerCase().padStart(4, "0") };
}

/** The readable part of a Gamepad API id, without the ids and mapping notes. */
export function gamepadName(id: string): string {
  const firefox = id.match(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-(.*)$/i);
  if (firefox) return firefox[1].trim();
  return id.replace(/\s*\((?:[^()]*?)(?:STANDARD GAMEPAD|Vendor:)[^()]*\)\s*$/i, "").trim() || id;
}
