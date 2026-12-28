// The receipt (owner 2026-12-28: "is that how you thought users were to be receiving their receipt?"): what was paid, on a slip of our
// own paper, then what it opened and the one place to use it.
import { offerById } from "../app/offers";
import { btn, facts, h, p, safe, small } from "./mail-look";
import { FAN } from "./goclip-mail";

const SITE = "https://golidee.com";
const USE: Record<string, [string, string]> = { goclip: [`${SITE}/goclip/app`, "Make your clips"], membership: [`${SITE}/packs`, "Open your packs"], product: [`${SITE}/account`, "Open your download"] };

export type Receipt = { order?: string; offer?: string; amount_cents?: number; paid?: number };
export function receiptMail(d: Receipt, now = Date.now()): { subject: string; body: string } {
  const o = offerById(String(d.offer || "")), name = safe(o?.name || d.offer || "Your order"), usd = `$${(Number(d.amount_cents || 0) / 100).toFixed(2)}`;
  const day = new Date(Number(d.paid) || now).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lusaka" });
  const [href, label] = USE[o?.lane || ""] || [`${SITE}/account`, "Open your account"], human = o?.lane === "service" || o?.lane === "listing";
  const slip = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 26px"><tr><td bgcolor="#fbf6e9" style="background:#fbf6e9;border:1px solid #ece2c8;border-radius:14px;padding:8px 22px 10px">${facts([
    ["Paid on", day], ["Order", `<span style="font-size:13px;word-break:break-all">${safe(d.order)}</span>`], [name, usd], ["Total paid", usd]], true)}</td></tr></table>`;
  return { subject: `Your receipt: ${o?.name || "GOLIDE"}, ${usd}`, body:
    h(`${name} is yours.`) + p(human ? "Thank you. We have your payment and write to you within 24 hours with the next steps." : "Thank you. Your payment is in and everything below is open now.") + slip +
    (o ? `<div style="font-size:16px;line-height:1.4;font-weight:600;margin:0 0 6px">What you have</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${o.includes.map((x, i) => { const top = i ? "border-top:1px solid #ece8dc;" : ""; return `<tr><td width="24" valign="top" style="padding:11px 0;${top}font-size:15px;line-height:1.5;color:#8a6410">&#10003;</td><td style="padding:11px 0;${top}font-size:15px;line-height:1.5">${safe(x)}</td></tr>`; }).join("")}</table><div style="height:18px;line-height:18px">&nbsp;</div>` : "") +
    btn(href, label) + (o?.lane === "goclip" ? FAN : "") +
    small(`${o?.interval === "month" ? `It renews every month for $${o.priceUsd} until you cancel, in <a href="${SITE}/account" style="color:#8a6410">your account</a>. ` : "You pay this once. "}Something wrong with this payment? Reply to this email.`) };
}
