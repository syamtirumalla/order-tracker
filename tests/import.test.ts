import { test } from "node:test";
import assert from "node:assert/strict";
import { testDatabase } from "./database.ts";
import { importOrders } from "../lib/import-orders.ts";
import { dueDate, deadlineStatus } from "../lib/deadlines.ts";

test("import preserves all references and repeat setup preserves edits", async t => {
  const db = await testDatabase(t);
  const rows = await db.order.findMany({ orderBy: { reference: "asc" } });
  assert.equal(rows.length, 12);
  assert.equal(rows[2].email, "mei.tanaka@example.com");
  assert.equal(rows[6].email, rows[7].email);
  assert.equal(rows[8].holdReason, null);
  const flagged = (status: string) => rows.filter(o =>
    deadlineStatus(dueDate(o.receivedOn, o.service), o.stage) === status
  ).map(o => o.reference);
  assert.deepEqual(flagged("late"), ["PT-1001","PT-1009","PT-1010","PT-1012"]);
  assert.deepEqual(flagged("at risk"), ["PT-1002","PT-1003","PT-1007","PT-1008"]);
  const where = { reference: "PT-1001" };
  await db.order.update({ where, data: { stage: "ISSUED" } });
  await importOrders(db);
  assert.equal((await db.order.findUniqueOrThrow({ where })).stage, "ISSUED");
  assert.equal(await db.order.count(), 12);
  assert.equal(await db.change.count(), 0);
});
