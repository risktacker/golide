// GoClip's own emails (owner 2026-12-27): the welcome, and the reminders to upgrade. What they say is here; when they go is decided from what
// somebody has used, never from a calendar alone. Prices and minutes come from app/offers.ts, so an email never names an old price.
import { GOCLIP_FREE_MINUTES, offerById, type Offer } from "../app/offers";
import { btn, p } from "./mail-look";

const SITE = "https://golidee.com", APP = `${SITE}/goclip/app`, SOFT = "#5f6470", LINE = "#ece8dc";
const safe = (v: unknown) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The first name; whoever has none is greeted without one. */
export const firstName = (name: unknown) => { const n = String(name || ""); return n.includes("@") ? "" : safe(n.trim().split(/\s+/)[0] || "").slice(0, 40); };
const minutesOf = (o: Offer) => Number(/^\d+/.exec(o.includes[0])?.[0] || 0);
const h = (t: string) => `<h1 style="margin:0 0 12px;font-size:30px;line-height:1.15;letter-spacing:-.6px;font-weight:600">${t}</h1>`;
const small = (t: string) => `<p style="margin:0;font-size:13px;line-height:1.6;color:${SOFT}">${t}</p>`;
const FAN = `<a href="${APP}" style="text-decoration:none"><img src="${SITE}/email/goclip-fan.jpg" width="520" alt="Five clips made by GoClip" style="display:block;border:0;width:100%;max-width:520px;height:auto;margin:4px 0 6px"></a>`;

// One plan a row: it reads the same on a phone and in every mail program
const POINTS: Record<string, string> = { "goclip-starter": "No GoClip tag. Up to 60 minutes from one video.", "goclip-pro": "All 32 edit styles, your colour and logo, and it follows whoever is talking." };
const row = (o: Offer, main: boolean) => `<tr><td style="padding:16px 0;border-top:1px solid ${LINE}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding-right:14px"><b style="font-size:17px;font-weight:600">${o.name.replace("GoClip ", "")}, $${o.priceUsd} a month</b><br><span style="font-size:14px;line-height:1.5;color:${SOFT}">${minutesOf(o)} minutes a month. ${POINTS[o.id] || ""}</span></td>
<td valign="middle" align="right" width="112"><a href="${SITE}/checkout/${o.id}" style="display:inline-block;padding:11px 14px;border-radius:9px;font-size:14px;line-height:1;font-weight:600;text-decoration:none;white-space:nowrap;${main ? "background:#e9c46a;border:1px solid #e9c46a;color:#1a1407" : "border:1px solid #d9d3c2;color:#16181d"}">Get ${o.name.replace("GoClip ", "")}</a></td></tr></table></td></tr>`;
/** The plans above theirs, and the 100 minutes for anybody who ran out. */
function plans(plan: string, title: string, pack: boolean) {
  if (plan === "pro") return "";
  const more = ["goclip-starter", "goclip-pro"].slice(plan === "starter" ? 1 : 0).map((id) => offerById(id)!), hundred = offerById("goclip-minutes-100")!;
  return `<div style="margin:30px 0 0;font-size:19px;line-height:1.3;font-weight:600">${title}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 0">${more.map((o, i) => row(o, i === 0)).join("")}</table>` +
    (pack ? small(`Only need a few? <a href="${SITE}/checkout/${hundred.id}" style="color:#8a6410">100 more minutes for $${hundred.priceUsd}</a>, once. They never expire.`) : "");
}

export type GoclipMail = { name?: string; plan?: string; left?: number; used?: number; month?: number; next?: string };
export function goclipMail(template: string, d: GoclipMail): { subject: string; body: string } | null {
  const first = firstName(d.name), hi = first ? `, ${first}` : "", plan = ["starter", "pro"].includes(String(d.plan)) ? String(d.plan) : "free", month = Number(d.month) || GOCLIP_FREE_MINUTES, left = Math.max(0, Math.round(Number(d.left) || 0));
  const next = d.next ? ` Your next ${month} come on ${safe(d.next).replace(/ /g, "&nbsp;")}.` : "";
  switch (template) {
    case "goclip-welcome": return { subject: `Welcome to GoClip${hi}. Your ${month} minutes are ready`, body:
      h(`Welcome to GoClip${hi}.`) + p(`${month} minutes are ready to use. Paste a YouTube link or upload a video, pick the part you want, and your clips come back edited, with captions.`) +
      btn(APP, "Make your first clips") + FAN + small("Clips made by GoClip, cut from videos by Marques Brownlee.") + plans(plan, "When you need more", false) };
    case "goclip-live": return { subject: `GoClip is open${hi}`, body:
      h("GoClip is open.") + p(`You asked to hear it first${hi}. ${month} minutes are yours every month, free, with no card. Paste a YouTube link or upload a video and your clips come back edited, with captions.`) +
      btn(APP, "Make your first clips") + FAN + small("Clips made by GoClip, cut from videos by Marques Brownlee.") + plans(plan, "When you need more", false) };
    case "goclip-start": return { subject: `Your ${month} minutes are still here${hi}`, body:
      h("Your first clips are one link away.") + p(`You have ${left || month} minutes and have not used them yet. One podcast, stream or talk is enough: paste its link and pick a part.`) + btn(APP, "Make your first clips") + FAN };
    case "goclip-low": return { subject: `${left} GoClip minutes left`, body:
      h(`${left} minutes left${hi}.`) + p(`You used ${Number(d.used) || Math.max(0, month - left)} minutes this month.${next}`) + plans(plan, "Keep clipping without a stop", true) };
    case "goclip-out": return { subject: plan === "free" ? `Your ${month} GoClip minutes are used` : "Your GoClip minutes are used", body:
      h(plan === "free" ? `That was all ${month} minutes${hi}.` : `Your minutes are used${hi}.`) + p(`Your clips are kept for 3 days, so download the ones you want.${next} To go on now, pick a plan.`) + plans(plan, "Go on today", true) };
    case "goclip-week": return { subject: "Your clips, without the GoClip tag", body:
      h(`Like your clips${hi}?`) + p("On a paid plan they come without the GoClip tag, in more edit styles, and from longer videos.") + plans(plan, "What each plan adds", false) + btn(APP, "Open GoClip").replace("margin:6px 0 20px", "margin:22px 0 0") };
    case "goclip-month": return { subject: `${month} new GoClip minutes${hi}`, body:
      h(`${month} new minutes${hi}.`) + p("A new month, a new video. They are yours until the month ends.") + btn(APP, "Make new clips") + FAN };
    default: return null;
  }
}
