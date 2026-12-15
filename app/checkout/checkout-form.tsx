"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// Signed-in buyers only. Step 1: confirm (and a brief for services). Step 2: Whop's card form is embedded right here on
// golidee.com (Whop's loader.js with our checkout session + its plan), built from GOLIDE's own price. Whop only takes
// the card; the order, the access and the receipt are GOLIDE's.

export default function CheckoutForm({ offerId, askBrief, email, priceLabel }: { offerId: string; askBrief: boolean; email: string; priceLabel: string }) {
  const [state, setState] = useState<"idle" | "busy" | "pay" | "soon" | "error">("idle");
  const [error, setError] = useState("");
  const [session, setSession] = useState<{ order: string; checkoutId: string; planId: string; purchaseUrl: string } | null>(null);

  // The card step runs on Whop's secure page for this one checkout, built from GOLIDE's own price (no Whop package).
  // Whop's in-page embed did not load with inline prices (tested 15 Dec 2026: elements.js has no mount, loader.js says
  // "no longer available"), so the buyer goes to the checkout's own purchase_url and comes back to /checkout/thanks.
  useEffect(() => {
    if (state === "pay" && session?.purchaseUrl) window.location.href = session.purchaseUrl;
  }, [state, session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setState("busy"); setError("");
    const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ offer: offerId, note: f.get("note") }) }).catch(() => null);
    const data = await res?.json().catch(() => null) as { ok?: boolean; ready?: boolean; error?: string; order?: string; checkoutId?: string; planId?: string; purchaseUrl?: string } | null;
    if (!res?.ok || !data?.ok) { setState("error"); setError(data?.error || "That did not go through. Try again."); return; }
    if (!data.ready) { setState("soon"); return; }
    setSession({ order: data.order!, checkoutId: data.checkoutId!, planId: data.planId || "", purchaseUrl: data.purchaseUrl! });
    setState("pay");
  }

  if (state === "soon") return <p className={styles.ok}>Card checkout is being switched on. We have your order and will email you the moment it is live.</p>;
  if (state === "pay") return <p className={styles.ok}>Opening secure payment for this order… <a href={session?.purchaseUrl}>Continue</a></p>;
  return <form className={styles.form} onSubmit={submit}>
    <p style={{ margin: 0 }}>Buying as <b>{email}</b></p>
    {askBrief && <textarea name="note" rows={4} placeholder="What do you need? One or two lines is enough." aria-label="Brief"
      style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit" }} />}
    <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Opening payment…" : `Pay ${priceLabel}`}</button>
    {state === "error" && <p className={styles.err} role="alert">{error}</p>}
    <p className={styles.fine}>Card, Apple Pay or Google Pay on Whop's secure payment page, then straight back here. Access unlocks on this account.</p>
  </form>;
}
