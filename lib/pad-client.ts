import { useEffect, useState } from "react";
import type { Pad } from "@/components/PadDrawing";

/*
 * Controller drawings in client components, fetched one at a time from /pads/<shape>
 * (app/pads/[shape]/route.ts) the first time one is drawn, and kept for the page's life.
 */

const loaded = new Map<string, Pad>();
const pending = new Map<string, Promise<Pad | null>>();

export function loadPad(shape: string): Promise<Pad | null> {
  const got = loaded.get(shape);
  if (got) return Promise.resolve(got);
  let p = pending.get(shape);
  if (!p) {
    p = fetch(`/pads/${encodeURIComponent(shape)}`)
      .then((r) => (r.ok ? (r.json() as Promise<Pad>) : null))
      .catch(() => null)
      .then((pad) => {
        if (pad) loaded.set(shape, pad);
        pending.delete(shape);
        return pad;
      });
    pending.set(shape, p);
  }
  return p;
}

/** Drawings the server page sent along, so the first paint has them. */
export function seedPads(pads: Record<string, Pad>) {
  for (const [shape, pad] of Object.entries(pads)) if (!loaded.has(shape)) loaded.set(shape, pad);
}

/** The drawing of `shape`: null until it has loaded. */
export function usePad(shape: string): Pad | null {
  const [, rerender] = useState(0);
  useEffect(() => {
    if (loaded.has(shape)) return;
    let live = true;
    loadPad(shape).then(() => live && rerender((n) => n + 1));
    return () => {
      live = false;
    };
  }, [shape]);
  return loaded.get(shape) ?? null;
}

/** The drawing of `shape`, or while it loads the last one shown, so the picture doesn't blink. */
export function usePadOrLast(shape: string): { shape: string; pad: Pad | null } {
  const pad = usePad(shape);
  const [last, setLast] = useState<{ shape: string; pad: Pad | null }>({ shape, pad });
  if (pad && last.pad !== pad) setLast({ shape, pad });
  return pad ? { shape, pad } : last;
}
