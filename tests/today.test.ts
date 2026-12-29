import { test } from "node:test";
import assert from "node:assert/strict";
import { todaysTen } from "../lib/today.ts";
import { TODAY } from "../lib/deadlines.ts";
import { listOrders } from "../lib/operations.ts";
import { testDatabase } from "./database.ts";

const base = {
  reference: "A", stage: "RECEIVED", heldFrom: null,
  service: "POLICE_CERT", receivedOn: "2027-01-08", neededBy: null,
} as const;

test("Friday includes Tuesday, then oldest missed date, then later dates", () => {
  const dates = ["13", "07", "12", "08", "14", "04", "11", "09"];
  const orders = dates.map(day => ({ ...base, reference: day, neededBy: "2027-01-" + day }));
  const picks = todaysTen(orders, "2027-01-08");
  assert.deepEqual(picks.map(p => p.reference), ["08","09","11","12","04","07","13","14"]);
  assert.deepEqual(picks.map(p => p.group), [0,0,0,0,1,1,2,2]);
});

test("later stage wins, including heldFrom, then ascending reference", () => {
  const picks = todaysTen([
    {...base, reference:"Z", stage:"ON_HOLD", heldFrom:"SUBMITTED"},
    {...base, reference:"B", stage:"ISSUED"},
    {...base, reference:"A", stage:"ISSUED"},
    {...base, reference:"C", stage:"DOCS_CHECKED"},
  ]);
  assert.deepEqual(picks.map(p => p.reference), ["A","B","Z","C"]);
  assert.match(picks[2].action, /hold/);
});

test("the earlier date wins and missing or later requests keep the deadline", () => {
  const picks = todaysTen([
    base, {...base, reference:"B", neededBy:"2027-02-01"},
    {...base, reference:"C", neededBy:TODAY},
  ]);
  assert.deepEqual(picks.map(p => p.actionDate), [TODAY,"2027-01-22","2027-01-22"]);
  assert.match(picks[0].source, /Customer/);
  assert.match(picks[1].source, /Service/);
});

test("empty or fully delivered lists give no suggestions", () => {
  assert.deepEqual(todaysTen([]), []);
  assert.deepEqual(todaysTen([{...base, stage:"DELIVERED", neededBy:TODAY}]), []);
});

test("sample selects ten of eleven open orders without changing deadline warnings", async t => {
  const db = await testDatabase(t);
  const orders = await db.order.findMany({ orderBy: {reference:"desc"} });
  const before = listOrders(orders);
  const picks = todaysTen(orders);
  assert.deepEqual(picks.map(p => p.reference), [
    "PT-1002","PT-1003","PT-1007","PT-1008","PT-1009",
    "PT-1001","PT-1010","PT-1012","PT-1011","PT-1006",
  ]);
  assert.deepEqual(listOrders(orders), before);
  assert.equal(picks[8].actionDate, "2027-01-14");
  assert.equal(before.find(o => o.reference === "PT-1011")?.due, "2027-01-22");
  assert.ok(picks.every(p => p.action && p.source));
});
