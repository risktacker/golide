"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "../lead-capture.module.css";

// One short form (owner 2026-12-27: "most of the payment i go through in most apps dont get any long"): Whop's card field on our page and our own
// button. No Whop email step, no PIN, no address: the buyer is signed in here, so the email goes along by itself. The card is typed into Whop's
// frame and never touches us; /api/checkout gets a one-use token, makes the order at our own price and pays it. The signed webhook opens the access.
// Cards only: with Google Pay in the list Whop picks it by itself and the button lights before a card is typed. If the field does not load, the same order can be paid on Whop's page.
type Result = { status?: string; redirected?: boolean; lastPaymentError?: { message?: string } | null };
type Payments = { create: (kind: string, options?: Record<string, unknown>) => { mount: (to: HTMLElement) => void; destroy?: () => void };
  createConfirmationToken: (input: { billingDetails: { email: string } }) => Promise<{ confirmationToken: string }> };
type Whop = { payments: { create: (options: Record<string, unknown>) => Payments; handleNextAction: (input: { clientSecret: string; returnUrl: string }) => Promise<Result> } };
type Answer = { ok?: boolean; ready?: boolean; error?: string; order?: string; status?: string; clientSecret?: string; purchaseUrl?: string };
const SCRIPT = "https://cdn.whop.com/elements/amber/elements.js";

export default function CheckoutForm({ offerId, askBrief, email, priceLabel, account, cents, monthly }: { offerId: string; askBrief: boolean; email: string; priceLabel: string; account: string; cents: number; monthly: boolean }) {
  const [state, setState] = useState<"loading" | "ready" | "busy" | "soon" | "failed">(account ? "loading" : "failed");
  const [complete, setComplete] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const card = useRef<HTMLDivElement>(null), brand = useRef<HTMLDivElement>(null), form = useRef<HTMLFormElement>(null);
  const whop = useRef<{ whop: Whop; payments: Payments } | null>(null);

  useEffect(() => {
    if (!account) return;
    let gone = false; const parts: { destroy?: () => void }[] = [];
    const late = window.setTimeout(() => { if (!gone) setSlow(true); }, 12000);
    const start = () => {
      const make = (window as unknown as { WhopElements?: () => Whop }).WhopElements;
      if (gone || !make || !card.current || !brand.current) return;
      try {
        const w = make();
        const payments = w.payments.create({ accountId: account, currency: "usd", amount: cents, returnUrl: `${window.location.origin}/checkout/thanks`, ...(monthly ? { setupFutureUsage: "off_session" } : {}),
          paymentMethodConfiguration: { enabled: ["card"], disabled: [], include_platform_defaults: false } });
        const pay = payments.create("payment", { wallets: { applePay: "never", googlePay: "never", payPal: "never" }, fields: { billingDetails: "minimal", address: "minimal", phone: "never" }, onChange: (e: { complete?: boolean }) => setComplete(Boolean(e?.complete)),
          onReady: () => { window.clearTimeout(late); setSlow(false); setState((s) => s === "loading" || s === "failed" ? "ready" : s); }, onError: () => setState("failed") });
        const mark = payments.create("branding");
        pay.mount(card.current); mark.mount(brand.current); parts.push(pay, mark); whop.current = { whop: w, payments };
      } catch { setState("failed"); }
    };
    if ((window as unknown as { WhopElements?: unknown }).WhopElements) start();
    else {
      const tag = document.querySelector<HTMLScriptElement>("script[data-whop-elements]") || document.createElement("script");
      tag.addEventListener("load", start); tag.addEventListener("error", () => setState("failed"));
      if (!tag.src) { tag.src = SCRIPT; tag.setAttribute("data-whop-elements", ""); document.head.appendChild(tag); }
    }
    return () => { gone = true; window.clearTimeout(late); for (const p of parts) { try { p.destroy?.(); } catch { /* it is gone */ } } };
  }, [account, cents, monthly]);

  const ask = async (token: string) => {
    const note = form.current ? new FormData(form.current).get("note") : "";
    const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ offer: offerId, note, token }) }).catch(() => null);
    const data = await res?.json().catch(() => null) as Answer | null;
    if (!res?.ok || !data?.ok) throw new Error(data?.error || "That did not go through. Try again.");
    return data;
  };
  const back = (e: unknown) => { setState((s) => s === "busy" ? (whop.current ? "ready" : "failed") : s); setError(e instanceof Error && e.message ? e.message : "That did not go through. Try again."); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!whop.current || state === "busy") return;
    setState("busy"); setError("");
    try {
      const { confirmationToken } = await whop.current.payments.createConfirmationToken({ billingDetails: { email } });
      const data = await ask(confirmationToken);
      if (!data.ready) { setState("soon"); return; }
      const thanks = `${window.location.origin}/checkout/thanks?order=${data.order}`;
      if (data.status !== "paid") {
        if (!data.clientSecret) throw new Error("");
        const next = await whop.current.whop.payments.handleNextAction({ clientSecret: data.clientSecret, returnUrl: thanks });      // the bank's own check, when it asks for one
        if (next.redirected) return;
        if (next.status !== "succeeded" && next.status !== "processing") throw new Error(next.lastPaymentError?.message || "Your bank did not confirm the payment. You were not charged.");
      }
      window.location.assign(thanks);
    } catch (e) { if ((e as { code?: string })?.code === "payment_request_cancelled") { setState("ready"); return; } back(e); }
  }
  async function onWhop() {
    setState("busy"); setError("");
    try { const data = await ask(""); if (!data.ready) { setState("soon"); return; } window.location.assign(data.purchaseUrl!); } catch (e) { back(e); }
  }

  if (state === "soon") return <p className={styles.ok}>Card checkout is being switched on. We have your order and will email you the moment it is live.</p>;
  return <form className={styles.form} onSubmit={submit} ref={form}>
    {askBrief && <textarea name="note" rows={3} placeholder="What do you need? One line is enough." aria-label="Brief"
      style={{ padding: "12px 14px", borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", background: "transparent", color: "inherit", font: "inherit" }} />}
    <div ref={card} style={{ minHeight: state === "loading" ? 180 : 0, display: state === "failed" ? "none" : "block" }} />
    {state === "failed" ? <button type="button" onClick={onWhop}>Pay {priceLabel} on Whop&apos;s page</button>
      : <button type="submit" disabled={state !== "ready" || !complete}>{state === "busy" ? "Paying…" : state === "loading" ? "Loading…" : `Pay ${priceLabel}`}</button>}
    {slow && state === "loading" && <p className={styles.fine}>Slow connection? <a href="#whop" onClick={(e) => { e.preventDefault(); void onWhop(); }}>Pay on Whop&apos;s page</a></p>}
    {error && <p className={styles.err} role="alert">{error}</p>}
    <div ref={brand} />
  </form>;
}
