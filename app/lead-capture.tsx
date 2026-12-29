"use client";

import { useState, type FormEvent } from "react";
import styles from "./lead-capture.module.css";
import { tell } from "./tracking";

// The one email form used across the site (operating plan, step 3). One offer everywhere: all 12 AI workflow packs,
// free. On success the browser holds the lead cookie and is sent to `next` (the packs, or the 3D kit download).
type Props = { source: string; tool?: string; offer?: "packs" | "kit" | "goclip"; title?: string; text?: string; next?: string; compact?: boolean };

export default function LeadCapture({ source, tool = "", offer = "packs", title, text, next, compact = false }: Props) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const heading = title ?? (offer === "kit" ? "Get the free 3D kit" : "Get all 12 AI workflow packs, free");
  const body = text ?? (offer === "kit"
    ? "Enter your email and the download starts. No account, no password."
    : "Every workflow with its prompts, tool links and a checklist you can print. One email, instant access.");
  const goTo = next ?? (offer === "kit" ? "/api/free/download?from=" + encodeURIComponent(source) : "/packs");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("busy"); setError("");
    const utm = typeof window !== "undefined" ? new URLSearchParams(window.location.search).toString().slice(0, 200) : "";
    const response = await fetch("/api/lead", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), name: form.get("name"), role: form.get("role"), website: form.get("website"), source, tool, offer, utm }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null) as { ok?: boolean; error?: string } | null;
    if (!response?.ok || !data?.ok) { setState("error"); setError(data?.error || "That did not go through. Try again."); return; }
    setState("done");
    tell("lead", { item: offer });
    window.location.href = goTo;
  }

  return <section className={`${styles.box} ${compact ? styles.compact : ""}`} aria-label={heading}>
    <div className={styles.copy}><h2>{heading}</h2><p>{body}</p></div>
    {state === "done" ? <p className={styles.ok}>Done. Opening it now…</p> :
      <form className={styles.form} onSubmit={submit}>
        <input name="email" type="email" required placeholder="you@email.com" autoComplete="email" aria-label="Email" />
        {!compact && <input name="name" type="text" placeholder="First name (optional)" autoComplete="given-name" aria-label="First name" />}
        {!compact && <select name="role" aria-label="What you do" defaultValue="">
          <option value="">I am a…</option><option>Creator</option><option>Founder</option><option>Marketer</option>
          <option>Student</option><option>Freelancer</option><option>Operations</option><option>Other</option>
        </select>}
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className={styles.trap} aria-hidden="true" />
        <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Sending…" : offer === "goclip" ? "Tell me first" : offer === "kit" ? "Download free" : "Get the packs"}</button>
        {state === "error" && <p className={styles.err} role="alert">{error}</p>}
        <p className={styles.fine}>Free. Unsubscribe any time. We never sell your email.</p>
      </form>}
  </section>;
}
