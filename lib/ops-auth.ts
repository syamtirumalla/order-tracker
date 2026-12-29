import { timingSafeEqual } from "node:crypto";

export function requireOps(request: Request): Response | undefined {
  if (process.env.NODE_ENV !== "production") return;

  const password = process.env.OPS_PASSWORD;
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (!password?.trim()) {
    return new Response("Operations unavailable.", { status: 503, headers });
  }

  const token = /^Basic +([A-Za-z0-9+/]+=*)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (token) {
    const supplied = Buffer.from(token, "base64");
    const expected = Buffer.from(`ops:${password}`, "utf8");
    if (supplied.length === expected.length && timingSafeEqual(supplied, expected)) return;
  }

  headers.set("WWW-Authenticate", 'Basic realm="PaperTrail operations", charset="UTF-8"');
  return new Response("Sign in to operations.", { status: 401, headers });
}
