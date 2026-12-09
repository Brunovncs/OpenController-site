import { getPad, PAD_SHAPES } from "@/lib/pads";

/** One controller's drawing from data/pads.json, as a static file per shape. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PAD_SHAPES.map((shape) => ({ shape }));
}

export async function GET(_request: Request, { params }: RouteContext<"/pads/[shape]">) {
  return Response.json(getPad((await params).shape));
}
