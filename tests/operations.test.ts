import { test } from "node:test";
import assert from "node:assert/strict";
import { listOrders } from "../lib/operations.ts";
import { testDatabase } from "./database.ts";

test("stage and deadline filters intersect, including holds", async t => {
  const rows = await (await testDatabase(t)).order.findMany();
  assert.equal(listOrders(rows).length, 12);
  assert.equal(listOrders(rows,"ON_HOLD").length, 2);
  assert.equal(listOrders(rows,"","at risk").length, 4);
  assert.deepEqual(listOrders(rows,"ON_HOLD","late").map(o=>o.reference), ["PT-1009"]);
  assert.equal(listOrders(rows,"DELIVERED","late").length, 0);
});
