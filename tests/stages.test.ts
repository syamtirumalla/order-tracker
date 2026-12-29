import { test } from "node:test";
import assert from "node:assert/strict";
import { flow, transition } from "../lib/stages.ts";

for (const [i, stage] of flow.entries()) {
  test(`allowed moves from ${stage}`, () => {
    const state = { stage, heldFrom: null, holdReason: null };
    assert.equal(transition(state, "advance")?.stage, flow[i+1]);
    for (const action of ["release", "skip", "hold"]) {
      assert.equal(transition(state, action, "  "), null);
    }
    const held = transition(state, "hold", "  Missing ID ");
    if (stage === "DELIVERED") return assert.equal(held, null);
    assert.ok(held);
    assert.equal(held.holdReason, "Missing ID");
    assert.equal(transition(held, "advance"), null);
    assert.equal(transition(held, "hold", "again"), null);
    assert.deepEqual(transition(held, "release"), state);
  });
}

test("legacy hold needs a valid return stage but can lack a reason", () => {
  const held = { stage: "ON_HOLD", holdReason: null } as const;
  for (const heldFrom of [null, "DELIVERED", "ON_HOLD"] as const)
    assert.equal(transition({ ...held, heldFrom }, "release"), null);
  assert.equal(transition({ ...held, heldFrom: "DOCS_CHECKED" }, "release")?.stage, "DOCS_CHECKED");
});
