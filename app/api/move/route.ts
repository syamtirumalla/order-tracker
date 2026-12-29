import { db } from "../../../lib/db.ts";
import { move } from "../../../lib/move.ts";
import { requireOps } from "../../../lib/ops-auth.ts";

export async function POST(request: Request) {
  // Protect the write itself even if routing changes later.
  const denied = requireOps(request);
  if (denied) return denied;
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const input = await request.json().catch(() => null);
  const status = await move(db, input);
  return new Response(null, { status });
}
