import type { Order } from "@prisma/client";
import { addWorkingDays, dueDate, TODAY } from "./deadlines.ts";
import { flow } from "./stages.ts";

type Candidate = Pick<Order, "reference" | "receivedOn" | "service" | "neededBy" | "stage" | "heldFrom">;

const actions = {
  RECEIVED: "Check the documents.",
  DOCS_CHECKED: "Submit the application.",
  SUBMITTED: "Follow up with the issuer.",
  ISSUED: "Arrange delivery.",
  ON_HOLD: "Resolve the hold or chase a response.",
};

function stageRank(order: Candidate) {
  const stage = order.stage === "ON_HOLD" ? order.heldFrom : order.stage;
  return stage && stage !== "ON_HOLD" ? flow.indexOf(stage) : -1;
}

export function todaysTen(orders: readonly Candidate[], today: string = TODAY) {
  const cutoff = addWorkingDays(today, 2);
  const candidates = orders.flatMap(order => {
    if (order.stage === "DELIVERED") return [];
    const due = dueDate(order.receivedOn, order.service);
    const earlierNeed = order.neededBy && order.neededBy < due ? order.neededBy : null;
    const actionDate = earlierNeed ?? due;
    // Upcoming commitments first, then missed dates, then longer-term work.
    const group = actionDate < today ? 1 : actionDate <= cutoff ? 0 : 2;
    return [{
      reference: order.reference,
      stage: order.stage,
      progress: stageRank(order),
      group,
      actionDate,
      source: earlierNeed ? "Customer needs it by" : "Service due",
      action: actions[order.stage],
    }];
  });

  return candidates.sort((a, b) =>
    a.group - b.group ||
    a.actionDate.localeCompare(b.actionDate) ||
    b.progress - a.progress ||
    a.reference.localeCompare(b.reference)
  ).slice(0, 10);
}
