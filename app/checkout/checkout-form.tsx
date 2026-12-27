"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// Signed-in buyers only. Step 1: confirm (and a brief for services). Step 2: Whop's card form (Elements) is embedded
// right here on golidee.com, built from GOLIDE's own price. Whop only takes
// the card; the order, the access and the receipt are GOLIDE's.

export default function CheckoutForm({ offerId, askBrief, email, priceLabel }: { offerId: string; askBrief: boolean; email: string; priceLabel: string }) {
  const [state, setState] = useState<"idle" | "busy" | "pay" | "soon" | "error">("idle");
  const [error, setError] = useState("");
  const [session, setSession] = useState<{ order: string; checkoutId: string; planId: string; purchaseUrl: string } | null>(null);

  // Whop's card form embedded on golidee.com (Whop support, 15 Dec 2026): load elements.js, then
  // WhopElements().checkout.create({ checkoutConfiguration }) -> handle.create("checkout").mount(selector).
  // If the embed does not load within 8 seconds, fall back to the checkout's own Whop page.
  useEffect(() => {
    if (state !== "pay" || !session) return;
    let done = false;
    const fallback = window.setTimeout(() => { if (!done) window.location.href = session.purchaseUrl; }, 8000);
    const mount = () => {
      try {
        const W = (window as unknown as { WhopElements?: () => { checkout: { create: (o: Record<string, unknown>) => { create: (k: string) => { mount: (sel: string) => void } } } } }).WhopElements;
        if (!W) return;
        const handle = W().checkout.create({ checkoutConfiguration: session.checkoutId, buyerEmail: email, lockBuyerEmail: true, returnUrl: `${window.location.origin}/checkout/thanks?order=${session.order}` });
        handle.create("checkout").mount("#whop-checkout");
        done = true; window.clearTimeout(fallback);
      } catch { /* the timeout sends the buyer to Whop's page */ }
    };
    if ((window as unknown as { WhopElements?: unknown }).WhopElements) mount();
    else {
      const tag = document.createElement("script");
      tag.src = "https://cdn.whop.com/elements/amber/elements.js";
      tag.setAttribute("data-whop-elements", "");
      tag.onload = mount;
      document.head.appendChild(tag);
    }
    return () => window.clearTimeout(fallback);
  }, [state, session, email]);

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
  if (state === "pay") return <div>
    <div id="whop-checkout" style={{ minHeight: 420 }} />
    <p className={styles.fine}>Secure card payment by Whop. Not loading? <a href={session?.purchaseUrl}>Pay on Whop&apos;s page</a>.</p>
  </div>;
  return <form className={styles.form} onSubmit={submit}>
    <p style={{ margin: 0, fontSize: 14, opacity: .75 }}>{email}</p>
    {askBrief && <textarea name="note" rows={4} placeholder="What do you need? One line is enough." aria-label="Brief"
      style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit" }} />}
    <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Opening payment…" : `Pay ${priceLabel}`}</button>
    {state === "error" && <p className={styles.err} role="alert">{error}</p>}
    <p className={styles.fine}>Card, Apple Pay or Google Pay. Secured by Whop.</p>
  </form>;
}
