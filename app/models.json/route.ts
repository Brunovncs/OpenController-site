import { modelsPayload } from "@/lib/models";

/** The whole controller list, for the list's search and the controller test (lib/models-client.ts). */
export const dynamic = "force-static";

export function GET() {
  return Response.json(modelsPayload());
}
