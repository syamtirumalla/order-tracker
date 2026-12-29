import { db } from "../lib/db.ts";
import { TODAY } from "../lib/deadlines.ts";
import { displayDate, labels, listOrders } from "../lib/operations.ts";
import MoveForm from "./move-form";

export const dynamic = "force-dynamic";

const services = { POLICE_CERT: "Police certificate", APOSTILLE: "Apostille", FINGERPRINT: "Fingerprinting" };

export default async function Home({ searchParams }: {
  searchParams: Promise<{stage?: string; risk?: string}>
}) {
  const {stage, risk} = await searchParams;
  const orders = await db.order.findMany({
    orderBy: {reference: "asc"}, include: {history: {orderBy: {id: "desc"}}},
  });
  const rows = listOrders(orders, stage, risk);
  return <>
    <header>PaperTrail <nav><a href="/today">Today’s 10</a><a href="/status">Customer status</a></nav></header>
    <main>
      <small>Operations · {displayDate(TODAY)}</small>
      <h1>Orders</h1>
      <form method="get">
        <label>Stage<select name="stage" defaultValue={stage}>
          <option value="">All stages</option>
          {Object.entries(labels).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <label>Deadline<select name="risk" defaultValue={risk}>
          <option value="">All deadlines</option>
          <option value="late">Late</option><option value="at risk">At risk</option>
        </select></label>
        <button>Apply filters</button>
      </form>
      <p>{rows.length} of {orders.length} orders · Open a row for actions and history.</p>
      <section>
        <div className="row head"><span>Order / service</span><span>Stage</span><span>Due date</span><span>Deadline</span></div>
        {!rows.length && <p className="panel">No orders match these filters.</p>}
        {rows.map(o => <details key={o.reference}>
          <summary className="row">
            <strong>{o.reference}<small>{services[o.service]}</small></strong>
            <span>{labels[o.stage]}</span>
            <span className="due">{displayDate(o.due)}</span>
            <span className={o.status === "late" ? "badge late" : o.status ? "badge risk" : "badge"}>
              {o.status === "late" ? "Late" : o.status ? "At risk" : o.stage === "DELIVERED" ? "—" : "On time"}
            </span>
          </summary>
          <div className="panel">
            {o.stage === "ON_HOLD" && <p>Held from {o.heldFrom && labels[o.heldFrom]} · {o.holdReason || "Reason not recorded"}</p>}
            {o.stage !== "DELIVERED" && <MoveForm reference={o.reference} version={o.version} stage={o.stage}/>}
            <strong>History</strong>
            {!o.history.length && <small>No changes recorded in the app.</small>}
            {o.history.map(h => <p key={h.id}>
              {labels[h.fromStage]} → {labels[h.toStage]}{h.reason && " · " + h.reason}
              <small>{h.actor} · {h.changedAt.replace("T"," ")}</small>
            </p>)}
          </div>
        </details>)}
      </section>
    </main>
  </>;
}
