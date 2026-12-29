export const flow = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"] as const;
export type Stage = typeof flow[number] | "ON_HOLD";
export type State = { stage: Stage; heldFrom: Stage | null; holdReason: string | null };

export function nextStage(stage: Stage) {
  if (stage === "ON_HOLD" || stage === "DELIVERED") return null;
  return flow[flow.indexOf(stage) + 1];
}

export function transition(current: State, action: string, reason = ""): State | null {
  const { stage, heldFrom } = current;
  if (stage === "DELIVERED") return null;
  if (stage === "ON_HOLD") {
    if (action !== "release" || !heldFrom || !nextStage(heldFrom)) return null;
    return { stage: heldFrom, heldFrom: null, holdReason: null };
  }
  if (action === "hold" && reason.trim()) {
    return { stage: "ON_HOLD", heldFrom: stage, holdReason: reason.trim() };
  }
  const next = nextStage(stage);
  if (action !== "advance" || !next) return null;
  return { stage: next, heldFrom: null, holdReason: null };
}
