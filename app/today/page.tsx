import { db } from "../../lib/db.ts";
import { TODAY } from "../../lib/deadlines.ts";
import { displayDate, labels } from "../../lib/operations.ts";
import { todaysTen } from "../../lib/today.ts";

export const dynamic = "force-dynamic";

const groups = ["Act soon", "Date passed", "Later"];

export default async function Today() {
  const orders = await db.order.findMany({
    select: { reference: true, stage: true, heldFrom: true, receivedOn: true,
      service: true, neededBy: true },
  });
  const picks = todaysTen(orders);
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
          {picks.map((pick, index) => <li key={pick.reference}>
            <span className="rank" aria-hidden="true">{index + 1}</span>
            <strong>{pick.reference}<small>{labels[pick.stage]}</small></strong>
            <span className={"badge " + ["risk", "late", ""][pick.group]}>{groups[pick.group]}</span>
            <span>{pick.source} {displayDate(pick.actionDate)}</span>
            <strong>{pick.action}</strong>
          </li>)}
        </ol>
      </section>
    </main>
  </>;
}
