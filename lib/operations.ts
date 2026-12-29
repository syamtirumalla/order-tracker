import type { Order } from "@prisma/client";
import { deadlineStatus, dueDate } from "./deadlines.ts";
import type { Stage } from "./stages.ts";

export const labels: Record<Stage, string> = {
  RECEIVED: "Received", DOCS_CHECKED: "Documents checked", SUBMITTED: "Submitted",
  ISSUED: "Issued", DELIVERED: "Delivered", ON_HOLD: "On hold",
};

export function listOrders<T extends Order>(orders: T[], stage = "", risk = "") {
  return orders.map(order => {
    const due = dueDate(order.receivedOn, order.service);
    const status = deadlineStatus(due, order.stage);
    return { ...order, due, status };
  }).filter(o => (!stage || o.stage === stage) && (!risk || o.status === risk));
}

export function displayDate(date: string) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-GB",
    { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
