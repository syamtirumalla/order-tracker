"use client";

import { useState } from "react";
import { flow } from "../../lib/stages.ts";
import { labels } from "../../lib/operations.ts";

export default function Status() {
  const [result, setResult] = useState<{
    status: string; expected: string; step: number | null; paused: boolean;
  }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <>
    <header>PaperTrail</header>
    <main className="lookup">
      <h1>Track your order</h1>
      <p>Enter the reference and email address you used for your order.</p>
      <section className="panel">
        <form onChange={() => { setResult(undefined); setError(""); }} onSubmit={async event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setBusy(true);
          setResult(undefined);
          setError("");
          try {
            const response = await fetch("/api/status", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify(Object.fromEntries(data)),
            });
            const body = await response.json();
            if (response.ok) setResult(body);
            else setError(body.error || "Please try again.");
          } catch {
            setError("Unable to check your order. Please try again.");
          } finally {
            setBusy(false);
          }
        }}>
          <label>Order reference<input required disabled={busy} name="reference" /></label>
          <label>Email address<input required disabled={busy} name="email" inputMode="email" /></label>
          <button disabled={busy}>{busy ? "Checking…" : "Check status"}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        <div role="status" aria-atomic="true">
          {result && <>
            {result.paused && <p className="badge risk">On hold</p>}
            <strong>{result.status}</strong>
            <ol className={result.paused ? "progress paused" : "progress"} aria-label="Order progress">
              {flow.map((stage, i) => {
                const current = i + 1 === result.step;
                const done = i + 1 < (result.step ?? 0);
                return <li key={stage} aria-current={current ? "step" : undefined}
                  className={done ? "done" : ""}>
                  <span aria-hidden="true">{done ? "✓" : i + 1}</span>
                  {labels[stage]}
                  {current && <small>{result.paused ? "Paused here" : "Current stage"}</small>}
                </li>;
              })}
            </ol>
            <p>Original expected date · {result.expected}</p>
          </>}
        </div>
      </section>
    </main>
  </>;
}
