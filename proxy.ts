import { NextResponse } from "next/server";
import { requireOps } from "./lib/ops-auth.ts";

export const config = { matcher: ["/", "/today", "/api/move"] };

export function proxy(request: Request) {
  return requireOps(request) ?? NextResponse.next();
}
