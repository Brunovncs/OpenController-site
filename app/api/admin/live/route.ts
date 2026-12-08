/** The dashboard's "now" strip, fetched again every minute by components/admin/Live.tsx. */

import { hasSession } from "@/lib/admin";
import type { Live } from "@/lib/admin-stats";
import { dbReady, rpc } from "@/lib/db";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  if (!dbReady()) return Response.json({ error: "unavailable" }, { status: 503, headers: NO_STORE });
  if (!(await hasSession())) return Response.json({ error: "forbidden" }, { status: 403, headers: NO_STORE });
  try {
    return Response.json(await rpc<Live>("admin_live"), { headers: NO_STORE });
  } catch (error) {
    console.error("admin live:", (error as Error).message);
    return Response.json({ error: "db" }, { status: 502, headers: NO_STORE });
  }
}
