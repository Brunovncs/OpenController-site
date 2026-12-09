import { useSyncExternalStore } from "react";
import { haystackOf, type IndexedModel, type ModelsPayload } from "./model-index";

/*
 * The whole controller list in client components, fetched once from /models.json
 * (app/models.json/route.ts) when something needs it: a search, a filter, a controller plugged in
 * for the test, or the browser being idle after the page loaded.
 */

let list: IndexedModel[] | null = null;
let pending: Promise<IndexedModel[] | null> | null = null;
const waiting = new Set<() => void>();

export function loadModels(): Promise<IndexedModel[] | null> {
  if (list) return Promise.resolve(list);
  if (!pending) {
    pending = fetch("/models.json")
      .then((r) => (r.ok ? (r.json() as Promise<ModelsPayload>) : null))
      .catch(() => null)
      .then((payload) => {
        const got = payload?.models.map((m) => ({ ...m, haystack: haystackOf(m, payload.words[m.family]) })) ?? null;
        pending = null;
        if (got) {
          list = got;
          for (const f of waiting) f();
        }
        return got;
      });
  }
  return pending;
}

/** Fetches the list once the browser has nothing else to do. */
export function prefetchModelsWhenIdle(): () => void {
  if (list) return () => {};
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(() => void loadModels(), { timeout: 4000 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = setTimeout(() => void loadModels(), 2500);
  return () => clearTimeout(id);
}

function subscribe(f: () => void) {
  waiting.add(f);
  return () => {
    waiting.delete(f);
  };
}

/** The list once it has loaded, null before. Doesn't start the fetch: loadModels() does. */
export function useModels(): IndexedModel[] | null {
  return useSyncExternalStore(
    subscribe,
    () => list,
    () => null,
  );
}
