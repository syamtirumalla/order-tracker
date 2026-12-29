import { customerStatus } from "../../../lib/customer.ts";
import { db } from "../../../lib/db.ts";

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const result = await customerStatus(db, input?.reference, input?.email);
  return Response.json(result ?? { error: "We couldn't find an order matching those details." }, {
    status: result ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
