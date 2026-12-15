"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// Signed-in buyers only. Step 1: confirm (and a brief for services). Step 2: Whop's card form is embedded right here on
// golidee.com (Whop's loader.js with our checkout session + its plan), built from GOLIDE's own price. Whop only takes
// the card; the order, the access and the receipt are GOLIDE's.

export default function CheckoutForm({ offerId, askBrief, email, priceLabel }: { offerId: string; askBrief: boolean; email: string; priceLabel: string }) {
  const [state, setState] = useState<"idle" | "busy" | "pay" | "soon" | "error">("idle");
  const [error, setError] = useState("");
  const [session, setSession] = useState<{ order: string; checkoutId: string; planId: string; purchaseUrl: string } | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== "pay" || !session || !mountRef.current) return;
    // Whop Elements (docs.whop.com/developer/guides/embed-checkout): WhopElements().checkout.create("checkout", opts).mount(selector)
    type El = { mount: (sel: string) => void };
    type WE = () => { checkout: { create: (kind: string, o: Record<string, unknown>) => El } };
    const mount = () => {
      try {
        const we = (window as unknown as { WhopElements?: WE }).WhopElements;
        if (!we) throw new Error("no WhopElements");
        we().checkout.create("checkout", {
          checkoutConfiguration: session.checkoutId,
          returnUrl: `${window.location.origin}/checkout/thanks?order=${session.order}`,
          onComplete: (c: { result?: string }) => { if (!c || c.result === "payment" || c.result === "setup") window.location.href = `/checkout/thanks?order=${session.order}`; },
        }).mount("#golide-checkout");
      } catch (e) { setError(`The card form could not load (${String(e).slice(0, 80)}).`); }
    };
    if ((window as unknown as { WhopElements?: unknown }).WhopElements) { mount(); return; }
    const s = document.createElement("script");
    s.src = "https://cdn.whop.com/elements/amber/elements.js"; s.setAttribute("data-whop-elements", "");
    s.onload = mount; s.onerror = () => setError("The card form could not load.");
    document.head.appendChild(s);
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
  if (state === "pay") return <>
    <div ref={mountRef} id="golide-checkout" style={{ minHeight: 460 }} aria-live="polite" />
    {error && <p className={styles.err}>{error} <a href={session?.purchaseUrl}>Pay on the secure Whop page instead</a>.</p>}
  </>;
  return <form className={styles.form} onSubmit={submit}>
    <p style={{ margin: 0 }}>Buying as <b>{email}</b></p>
    {askBrief && <textarea name="note" rows={4} placeholder="What do you need? One or two lines is enough." aria-label="Brief"
      style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit" }} />}
    <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Opening payment…" : `Pay ${priceLabel}`}</button>
    {state === "error" && <p className={styles.err} role="alert">{error}</p>}
    <p className={styles.fine}>Card, Apple Pay and Google Pay, processed securely by Whop. Access unlocks on this account straight after payment.</p>
  </form>;
}
