import PADS from "@/data/pads.json";
import type { Pad } from "@/components/PadDrawing";

/*
 * Every controller drawing, for the server: pages that draw a controller on the server and the
 * /pads/<shape> route the client components fetch one from. Client components don't import this.
 */
const ALL = PADS as unknown as Record<string, Pad>;

export const PAD_SHAPES = Object.keys(ALL);

export function getPad(shape: string): Pad {
  return ALL[shape] ?? ALL.generic;
}
