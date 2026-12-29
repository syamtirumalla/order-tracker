import { db } from "../../lib/db.ts";
import { TODAY } from "../../lib/deadlines.ts";
import { displayDate, labels } from "../../lib/operations.ts";
import { todaysTen } from "../../lib/today.ts";

export const dynamic = "force-dynamic";

const groups = ["Act soon", "Date passed", "Later"];

export default async function Today() {
  const orders = await db.order.findMany({
    select: { reference: true, stage: true, heldFrom: true, receivedOn: true,
      service: true, neededBy: true, customerName: true },
  });
  const picks = todaysTen(orders);
  const byReference = new Map(orders.map(order => [order.reference, order]));
  return <>
    <header>PaperTrail <a href="/">All orders</a></header>
    <main>
      <small>Operations · {displayDate(TODAY)}</small>
      <h1>Today’s 10</h1>
      <p>Start with today and the next two working days, then tackle missed dates.
        Each order uses the earlier of its service deadline and the customer’s requested date.</p>
      <section>
        {!picks.length && <p className="empty">All orders have been delivered.</p>}
        <ol className="priorities">
          {picks.map((pick, index) => {
            const order = byReference.get(pick.reference)!;
            const ref = encodeURIComponent(pick.reference);
            return <li key={pick.reference}>
              <a href={`/?open=${ref}#${ref}`}>
                <span className="rank" aria-hidden="true">{index + 1}</span>
                <strong><u>{pick.reference}</u><small>{order.customerName}</small><small>{labels[pick.stage]}</small></strong>
                <span className={"badge " + ["risk", "late", ""][pick.group]}>{groups[pick.group]}</span>
                <span>{pick.source} {displayDate(pick.actionDate)}
                  {pick.source === "Service due" && <small>Needed by {order.neededBy ? displayDate(order.neededBy) : "—"}</small>}
                </span>
                <strong>{pick.action}</strong>
              </a>
            </li>;
          })}
        </ol>
      </section>
    </main>
  </>;
}
