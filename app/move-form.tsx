"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { nextStage, type Stage } from "../lib/stages.ts";
import { labels } from "../lib/operations.ts";

// Keep feedback outside the list because a move can remove a filtered row.
const Saved = createContext<(message: string) => void>(() => {});

export function MoveFeedback({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState("");
  return <Saved.Provider value={setNotice}>
    <div className="notice" role="status">{notice}</div>
    {children}
  </Saved.Provider>;
}

export default function MoveForm({ reference, version, stage }: {
  reference: string; version: number; stage: Stage;
}) {
  const [action, setAction] = useState(stage === "ON_HOLD" ? "release" : "advance");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const next = nextStage(stage);
  const notify = useContext(Saved);
  const router = useRouter();
  return <form onSubmit={async event => {
    event.preventDefault();
    if (action === "advance" && next === "DELIVERED" &&
        !window.confirm(`Mark ${reference} as delivered? This is the final stage and cannot be undone.`)) return;
    const fields = new FormData(event.currentTarget);
    notify("");
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/move", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, version, action, actor: fields.get("actor"),
          reason: fields.get("reason") ?? undefined }),
      });
      if (response.ok) {
        notify(`${reference} saved successfully.`);
        router.refresh();
        return;
      }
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
