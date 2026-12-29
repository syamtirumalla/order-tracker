import assert from "node:assert/strict";
import { test } from "node:test";
import { customerStatus } from "../lib/customer.ts";
import { testDatabase } from "./database.ts";

test("customer gets only a generic status and target date, even on hold", async t => {
  const db = await testDatabase(t);
  assert.deepEqual(await customerStatus(db, " pt-1004 ", " Lucas.Pereira@Example.COM "), {
    status: "Your order is on hold. Processing is paused.", expected: "18 Jan 2027",
  });
  assert.ok(await customerStatus(db, "PT-1003", "mei.tanaka@example.com"));
});

test("wrong reference, wrong email and malformed inputs all fail alike", async t => {
  const db = await testDatabase(t);
  assert.equal(await customerStatus(db, "PT-1003", "lucas.pereira@example.com"), null);
  assert.equal(await customerStatus(db, "PT-9999", "mei.tanaka@example.com"), null);
  assert.equal(await customerStatus(db, "PT-1003", undefined), null);
});
