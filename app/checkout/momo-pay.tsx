"use client";

import { useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// Zambia: pay by mobile money, then send the transaction ID. Access unlocks when GOLIDE confirms (usually within hours).
export default function MomoPay({ offerId }: { offerId: string }) {
  const [step, setStep] = useState<"start" | "pay" | "sent" | "busy">("start");
  const [info, setInfo] = useState<{ order: string; amountZmw: number; network: string; number: string; name: string; reference: string } | null>(null);
  const [error, setError] = useState("");
  async function start() {
    setStep("busy"); setError("");
    const r = await fetch("/api/checkout/momo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ offer: offerId }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    if (!r?.ok || !d?.ok) { setStep("start"); setError(d?.error || "Try again."); return; }
    setInfo(d); setStep("pay");
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/checkout/momo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ order: info?.order, txid: f.get("txid"), phone: f.get("phone") }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    if (!r?.ok || !d?.ok) { setError(d?.error || "Try again."); return; }
    setStep("sent");
  }
  if (step === "sent") return <p className={styles.ok}>Thank you. We are checking the payment; your access unlocks on this account as soon as it is confirmed, usually within a few hours. Questions: WhatsApp +260 770 688 389.</p>;
  if (step === "pay" && info) return <form className={styles.form} onSubmit={send}>
    <p style={{ margin: 0 }}>1. Send <b>K{info.amountZmw}</b> by <b>{info.network}</b> to <b>{info.number}</b> ({info.name}). Use reference <b>{info.reference}</b> if your network asks for one.</p>
    <p style={{ margin: 0 }}>2. Type the transaction ID from the confirmation SMS:</p>
    <input name="txid" required placeholder="Transaction ID" aria-label="Transaction ID" />
    <input name="phone" placeholder="Number you paid from (optional)" aria-label="Phone" />
    <button type="submit">I have paid</button>
    {error && <p className={styles.err}>{error}</p>}
  </form>;
  return <div style={{ display: "grid", gap: 6 }}>
    <button type="button" onClick={start} disabled={step === "busy"} style={{ padding: "12px 16px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 25%, transparent)", background: "transparent", color: "inherit", font: "inherit", fontWeight: 700, cursor: "pointer" }}>
      {step === "busy" ? "Opening…" : "In Zambia? Pay with Airtel Money or MTN MoMo"}</button>
    {error && <p className={styles.err}>{error}</p>}
  </div>;
}
