import { test } from "node:test";
import assert from "node:assert/strict";
import { requireOps } from "../lib/ops-auth.ts";

function check(mode: string, password?: string, authorization?: string) {
  const previous = process.env;
  try {
    process.env = { ...previous, NODE_ENV: mode } as NodeJS.ProcessEnv;
    if (password === undefined) delete process.env.OPS_PASSWORD;
    else process.env.OPS_PASSWORD = password;
    return requireOps(new Request("http://localhost/", {
      headers: authorization ? { authorization } : {},
    }));
  } finally {
    process.env = previous;
  }
}

const basic = (value: string) => "Basic " + Buffer.from(value).toString("base64");

test("development requires no operations credentials", () => {
  assert.equal(check("development"), undefined);
  assert.equal(check("development", "configured"), undefined);
});

test("production blocks access without a usable password", () => {
  for (const password of [undefined, "", "   "]) {
    assert.equal(check("production", password, basic("ops:"))?.status, 503);
  }
});

test("production challenges missing, malformed and incorrect credentials", () => {
  for (const header of [undefined, "Basic !", "Bearer token", basic("bad:pass"), basic("ops:fail")]) {
    const response = check("production", "pass", header);
    assert.equal(response?.status, 401);
    assert.match(response.headers.get("WWW-Authenticate") ?? "", /^Basic /);
  }
  assert.equal(check("production", "a:b", basic("ops:a:b")), undefined);
});
