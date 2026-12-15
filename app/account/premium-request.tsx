"use client";

import { useState, type FormEvent } from "react";

// Premium: ask for this month's workflow setup.
export default function PremiumRequest({ workflows }: { workflows: { slug: string; title: string }[] }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    const r = await fetch("/api/premium-request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ workflow: f.get("workflow"), details: f.get("details") }) }).catch(() => null);
    const d = await r?.json().catch(() => null) as { ok?: boolean; error?: string } | null;
    if (!r?.ok || !d?.ok) { setState("error"); setMsg(d?.error || "Try again."); return; }
    setState("done");
  }
  if (state === "done") return <p><b>Got it.</b> We reply within 24 hours with the plan and the first questions.</p>;
  const field = { padding: "11px 13px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit", width: "100%" } as const;
  return <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
    <select name="workflow" style={field} defaultValue=""><option value="">Which workflow? (or something custom)</option>{workflows.map((w) => <option key={w.slug} value={w.slug}>{w.title}</option>)}</select>
    <textarea name="details" rows={4} required placeholder="What should it do for you? Which accounts or tools do you already use?" style={field} />
    <button type="submit" disabled={state === "busy"} style={{ padding: "12px 16px", border: 0, borderRadius: 10, background: "#f5c84b", color: "#111", fontWeight: 700, cursor: "pointer" }}>{state === "busy" ? "Sending…" : "Request this month's setup"}</button>
    {state === "error" && <p style={{ color: "#e5484d", margin: 0 }}>{msg}</p>}
  </form>;
}
