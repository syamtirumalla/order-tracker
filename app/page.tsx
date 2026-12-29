import { db } from "../lib/db.ts";
import { TODAY } from "../lib/deadlines.ts";
import { displayDate, filterOrders, labels, listOrders, orderCounts } from "../lib/operations.ts";
import MoveForm, { MoveFeedback } from "./move-form";

export const dynamic = "force-dynamic";

const services = { POLICE_CERT: "Police certificate", APOSTILLE: "Apostille", FINGERPRINT: "Fingerprinting" };

export default async function Home({ searchParams }: {
  searchParams: Promise<{stage?: string; risk?: string; q?: string; open?: string}>
}) {
  const { stage, risk, q, open } = await searchParams;
  const orders = await db.order.findMany({
    orderBy: {reference: "asc"}, include: {history: {orderBy: {id: "desc"}}},
  });
  const all = listOrders(orders);
  const rows = filterOrders(all, stage, risk, typeof q === "string" ? q : "");
  const counts = orderCounts(all);
  return <>
    <header>PaperTrail <nav><a href="/today">Today’s 10</a><a href="/status">Customer status</a></nav></header>
    <main>
      <small>Operations · {displayDate(TODAY)}</small>
      <h1>Orders</h1>
      <nav className="counts" aria-label="Filter all orders">
        <a href="/?risk=late" aria-current={risk === "late" && !stage && !q}><span>Late</span><b className="late">{counts.late}</b></a>
        <a href="/?risk=at+risk" aria-current={risk === "at risk" && !stage && !q}><span>At risk</span><b className="risk">{counts.risk}</b></a>
        <a href="/?stage=ON_HOLD" aria-current={stage === "ON_HOLD" && !risk && !q}><span>On hold</span><b>{counts.held}</b></a>
      </nav>
      <form method="get" className="filters">
        <label>Order reference<input type="search" name="q" defaultValue={q} placeholder="e.g. PT-1003" /></label>
        <label>Stage<select name="stage" defaultValue={stage}>
          <option value="">All stages</option>
          {Object.entries(labels).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <label>Deadline<select name="risk" defaultValue={risk}>
          <option value="">All deadlines</option>
          <option value="late">Late</option><option value="at risk">At risk</option>
        </select></label>
        <button>Apply filters</button>
        <a href="/">Clear all</a>
      </form>
      <p>{rows.length} of {orders.length} orders · Open a row for actions and history.</p>
      <MoveFeedback>
      <section aria-label="Orders">
        <div className="row head"><span>Order / customer</span><span>Stage</span><span>Due date</span><span>Deadline</span></div>
        {!rows.length && <p className="panel">No orders match these filters.</p>}
        {rows.map(o => <details key={o.reference} open={open === o.reference}>
          <summary className="row" id={o.reference}>
            <strong>{o.reference}<small>{o.customerName} · {services[o.service]}</small></strong>
            <span>{labels[o.stage]}</span>
            <span className="due">{displayDate(o.due)}<small>Needed by {o.neededBy ? displayDate(o.neededBy) : "—"}</small></span>
            <span className={o.status === "late" ? "badge late" : o.status ? "badge risk" : "badge"}>
              {o.status === "late" ? "Late" : o.status ? "At risk" : o.stage === "DELIVERED" ? "—" : "On time"}
            </span>
          </summary>
          <div className="panel">
            {o.stage === "ON_HOLD" && <p>Held from {o.heldFrom && labels[o.heldFrom]} · {o.holdReason || "Reason not recorded"}</p>}
            {o.stage !== "DELIVERED" && <MoveForm key={o.version} reference={o.reference} version={o.version} stage={o.stage}/>}
            <strong>History</strong>
            {!o.history.length && <small>No changes recorded in the app.</small>}
            {o.history.map(h => <p key={h.id}>
              {labels[h.fromStage]} → {labels[h.toStage]}{h.reason && " · " + h.reason}
              <small>{h.actor} · {h.changedAt.replace("T"," ")}</small>
            </p>)}
          </div>
        </details>)}
      </section>
      </MoveFeedback>
    </main>
  </>;
}
