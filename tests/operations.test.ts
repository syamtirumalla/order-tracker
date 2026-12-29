import { test } from "node:test";
import assert from "node:assert/strict";
import { filterOrders, listOrders, orderCounts } from "../lib/operations.ts";
import { testDatabase } from "./database.ts";

test("stage and deadline filters intersect, including holds", async t => {
  const rows = listOrders(await (await testDatabase(t)).order.findMany());
  assert.equal(filterOrders(rows).length, 12);
  assert.equal(filterOrders(rows,"ON_HOLD").length, 2);
  assert.equal(filterOrders(rows,"","at risk").length, 4);
  assert.deepEqual(filterOrders(rows,"ON_HOLD","late").map(o=>o.reference), ["PT-1009"]);
  assert.equal(filterOrders(rows,"DELIVERED","late").length, 0);
});

test("quick counts include held deadlines and reference search combines with filters", async t => {
  const rows = listOrders(await (await testDatabase(t)).order.findMany());
  assert.deepEqual(orderCounts(rows), { late: 4, risk: 4, held: 2 });
  assert.equal(filterOrders(rows, "", "", " pt-101 ").length, 3);
  assert.deepEqual(filterOrders(rows, "ON_HOLD", "late", "009").map(o => o.reference), ["PT-1009"]);
  assert.equal(filterOrders(rows, "", "at risk", "009").length, 0);
});
