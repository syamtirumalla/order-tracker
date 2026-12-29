import { test } from "node:test";
import assert from "node:assert/strict";
import { testDatabase } from "./database.ts";
import { move } from "../lib/move.ts";
import { TODAY } from "../lib/deadlines.ts";

const where = { reference: "PT-1003" };
const request = { ...where, version: 0, actor: " Sam ", action: "advance" };

test("server rejects malformed, illegal and stale moves without history", async t => {
  const db = await testDatabase(t);
  for (const input of [null, {actor:" "}, {action:"hold",reason:" "}, {action:"release"},
    {action:"DELIVERED"}, {version:"0"}, {reference:"PT-1005"}, {reference:"PT-1004"}]) {
    assert.equal(await move(db, input && {...request,...input}), 400);
  }
  assert.equal(await move(db, {...request,version:1}), 409);
  assert.equal(await db.change.count(), 0);
});

test("two simultaneous requests only advance one stage and record one change", async t => {
  const db = await testDatabase(t);
  const statuses = await Promise.all([move(db, request), move(db, request)]);
  assert.deepEqual(statuses.sort(), [200,409]);
  const row = await db.order.findUniqueOrThrow({ where, include: {history:true} });
  assert.equal(row.version, 1);
  assert.equal(row.stage, "DOCS_CHECKED");
  assert.equal(row.history.length, 1);
  const log = row.history[0];
  assert.equal(log.actor, "Sam");
  assert.equal(log.fromStage, "RECEIVED");
  assert.equal(log.toStage, row.stage);
  assert.ok(log.changedAt.startsWith(TODAY+"T"));
});

test("release restores stage, preserves history and rejects pre-hold version", async t => {
  const db = await testDatabase(t);
  assert.equal(await move(db, {...request,action:"hold",reason:" ID "}), 200);
  assert.equal(await move(db, {...request,action:"release",version:1}), 200);
  assert.equal(await move(db, request), 409);
  const row = await db.order.findUniqueOrThrow({where});
  assert.equal(row.stage, "RECEIVED");
  assert.equal(row.stageSince, TODAY);
  assert.equal(row.holdReason, null);
  assert.equal((await db.change.findFirstOrThrow({where:{toStage:"ON_HOLD"}})).reason, "ID");
});

test("a failed history insert rolls back the order update", async t => {
  const db = await testDatabase(t);
  await db.$executeRawUnsafe("CREATE TRIGGER fail BEFORE INSERT ON 'Change' BEGIN SELECT RAISE(ABORT, 'test'); END");
  await assert.rejects(move(db, request));
  const row = await db.order.findUniqueOrThrow({ where });
  assert.equal(row.version, 0);
  assert.equal(row.stage, "RECEIVED");
});
