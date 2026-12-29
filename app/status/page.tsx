"use client";

import { useState } from "react";

export default function Status() {
  const [result, setResult] = useState<{ status: string; expected: string }>();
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
        {result && <div role="status"><strong>{result.status}</strong>
          <p>Original expected date · {result.expected}</p></div>}
      </section>
    </main>
  </>;
}
