import type { PrismaClient } from "@prisma/client";
import { dueDate } from "./deadlines.ts";
import { displayDate } from "./operations.ts";
import { flow } from "./stages.ts";

const messages = {
  RECEIVED: "We received your order.",
  DOCS_CHECKED: "We checked your documents.",
  SUBMITTED: "We submitted your application for processing.",
  ISSUED: "Your document has been issued.",
  DELIVERED: "Your document has been delivered.",
  ON_HOLD: "Your order is on hold. Processing is paused.",
};

export async function customerStatus(db: PrismaClient, reference: unknown, email: unknown) {
  if (typeof reference !== "string" || typeof email !== "string") return null;
  const order = await db.order.findFirst({
    where: { reference: reference.trim().toUpperCase(), email: email.trim().toLowerCase() },
    select: { stage: true, heldFrom: true, service: true, receivedOn: true },
  });
  if (!order) return null;
  const paused = order.stage === "ON_HOLD";
  const current = paused ? order.heldFrom : order.stage;
  return {
    step: current && current !== "ON_HOLD" ? flow.indexOf(current) + 1 : null,
    paused,
    status: messages[order.stage],
    expected: displayDate(dueDate(order.receivedOn, order.service)),
  };
}
