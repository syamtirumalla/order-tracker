import assert from "node:assert/strict";
import { test } from "node:test";
import { customerStatus } from "../lib/customer.ts";
import { testDatabase } from "./database.ts";

test("customer gets only a generic status and target date, even on hold", async t => {
  const db = await testDatabase(t);
  assert.deepEqual(await customerStatus(db, " pt-1004 ", " Lucas.Pereira@Example.COM "), {
    status: "Your order is on hold. Processing is paused.", expected: "18 Jan 2027",
    step: 1, paused: true,
  });
  const held = await customerStatus(db, "PT-1009", "owen.clarke@example.com");
  assert.equal(held?.step, 2);
  assert.equal(held?.paused, true);
  const received = await customerStatus(db, "PT-1003", "mei.tanaka@example.com");
  assert.equal(received?.step, 1);
  assert.equal(received?.paused, false);
  assert.equal((await customerStatus(db, "PT-1005", "sara.haddad@example.com"))?.step, 5);
});

test("wrong reference, wrong email and malformed inputs all fail alike", async t => {
  const db = await testDatabase(t);
  assert.equal(await customerStatus(db, "PT-1003", "lucas.pereira@example.com"), null);
  assert.equal(await customerStatus(db, "PT-9999", "mei.tanaka@example.com"), null);
  assert.equal(await customerStatus(db, "PT-1003", undefined), null);
});
