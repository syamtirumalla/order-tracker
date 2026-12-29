import { db } from "../../../lib/db.ts";
import { move } from "../../../lib/move.ts";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const input = await request.json().catch(() => null);
  const status = await move(db, input);
  return new Response(null, { status });
}
