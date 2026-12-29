"use client";

import { useState } from "react";
import { nextStage, type Stage } from "../lib/stages.ts";
import { labels } from "../lib/operations.ts";

export default function MoveForm({ reference, version, stage }: {
  reference: string; version: number; stage: Stage;
}) {
  const [action, setAction] = useState(stage === "ON_HOLD" ? "release" : "advance");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const next = nextStage(stage);
  return <form onSubmit={async event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/move", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, version, action, actor: fields.get("actor"),
          reason: fields.get("reason") ?? undefined }),
      });
      if (response.ok) return window.location.reload();
      setMessage(response.status === 409 ? "This order changed. Refresh before trying again."
        : "Could not save. Check the name, action and hold reason.");
    } catch {
      setMessage("Connection lost. Refresh to check whether your change was saved.");
    }
    setBusy(false);
  }}>
    <label>Your name<input name="actor" required /></label>
    <label>Action<select value={action} onChange={e => setAction(e.target.value)}>
      {next ? <><option value="advance">Move to {labels[next]}</option>
        <option value="hold">Put on hold</option></> : <option value="release">Release hold</option>}
    </select></label>
    {action === "hold" && <label>Hold reason<input name="reason" required /></label>}
    <button disabled={busy}>{busy ? "Saving…" : "Save change"}</button>
    {message && <p role="alert">{message}</p>}
  </form>;
}
