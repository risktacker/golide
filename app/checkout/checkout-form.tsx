"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// Step 1: email (+ optional brief for services). Step 2: Whop's checkout mounts inside this page, built from GOLIDE's
// own price. If Whop's script cannot load, the buyer gets the hosted Whop link for the same checkout.
declare global { interface Window { WhopElements?: () => { checkout: { create: (o: Record<string, unknown>) => { mount: (el: HTMLElement | string) => void } } } } }

export default function CheckoutForm({ offerId, askBrief }: { offerId: string; askBrief: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "pay" | "soon" | "error">("idle");
  const [error, setError] = useState("");
  const [session, setSession] = useState<{ order: string; checkoutId: string; purchaseUrl: string } | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== "pay" || !session || !mountRef.current) return;
    const mount = () => {
      try {
        const el = window.WhopElements!().checkout.create({
          checkoutConfiguration: session.checkoutId,
          returnUrl: `${window.location.origin}/checkout/thanks?order=${session.order}`,
          onComplete: () => { window.location.href = `/checkout/thanks?order=${session.order}`; },
        });
        el.mount(mountRef.current!);
      } catch { window.location.href = session.purchaseUrl; }
    };
    if (window.WhopElements) { mount(); return; }
    const s = document.createElement("script");
    s.src = "https://cdn.whop.com/elements/amber/elements.js"; s.setAttribute("data-whop-elements", "");
    s.onload = mount; s.onerror = () => { window.location.href = session.purchaseUrl; };
    document.head.appendChild(s);
  }, [state, session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setState("busy"); setError("");
    const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ offer: offerId, email: f.get("email"), note: f.get("note"), website: f.get("website") }) }).catch(() => null);
    const data = await res?.json().catch(() => null) as { ok?: boolean; ready?: boolean; error?: string; order?: string; checkoutId?: string; purchaseUrl?: string } | null;
    if (!res?.ok || !data?.ok) { setState("error"); setError(data?.error || "That did not go through. Try again."); return; }
    if (!data.ready) { setState("soon"); return; }
    setSession({ order: data.order!, checkoutId: data.checkoutId!, purchaseUrl: data.purchaseUrl! });
    setState("pay");
  }

  if (state === "soon") return <p className={styles.ok}>Card checkout opens very soon. You are on the list for this item: we will email you the moment it is live, or reply on hello@golidee.com to pay by mobile money now.</p>;
  if (state === "pay") return <div ref={mountRef} style={{ minHeight: 420 }} aria-live="polite" />;
  return <form className={styles.form} onSubmit={submit}>
    <input name="email" type="email" required placeholder="you@email.com" autoComplete="email" aria-label="Email" />
    {askBrief && <textarea name="note" rows={4} placeholder="What do you need? One or two lines is enough." aria-label="Brief"
      style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit" }} />}
    <input name="website" type="text" tabIndex={-1} autoComplete="off" className={styles.trap} aria-hidden="true" />
    <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Opening checkout…" : "Continue to payment"}</button>
    {state === "error" && <p className={styles.err} role="alert">{error}</p>}
    <p className={styles.fine}>Secure card payment, processed by Whop. Your access is set up on golidee.com straight after payment.</p>
  </form>;
}
