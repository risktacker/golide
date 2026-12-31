// Drains golide_outbox every 10 minutes (cron in wrangler.jsonc). Uses Cloudflare Email Sending through the EMAIL
// binding. Until that binding exists (Workers Paid, owner: next month) this returns at once and the queue keeps
// growing in order, so the first send after switching on catches everyone up, oldest first, within the daily cap.
//
// To switch on: Workers Paid -> onboard golidee.com in Email Service -> add to wrangler.jsonc
//   "send_email": [{ "name": "EMAIL" }]
// and deploy. Nothing else changes.

import { btn, facts, figures, h, p, safe, shell } from "./mail-look";
import { goclipMail, type GoclipMail } from "./goclip-mail";
import { receiptMail, type Receipt } from "./receipt-mail";
import { toolById } from "../app/ai/data";
import { renderGuideEmail, type GuideRow } from "./newsletter";

type Mail = { to: string; from: string | { email: string; name: string }; subject: string; html: string; text: string; headers?: Record<string, string> };
type MailEnv = { DB: D1Database; EMAIL?: { send(m: Mail): Promise<unknown> }; RESEND_API_KEY?: string };

// Two ways to send (owner 2026-12-16, newsletter): Cloudflare Email Sending (EMAIL binding, Workers Paid) or Resend
// (free plan: 3,000 emails a month, 100 a day; RESEND_API_KEY as a Worker secret after golidee.com is verified there).
// Whichever is set sends; with neither, mail waits in the queue in order.
function sender(env: MailEnv): ((m: Mail) => Promise<unknown>) | null {
  if (env.EMAIL) return (m) => env.EMAIL!.send(m);
  if (env.RESEND_API_KEY) return async (m) => {
    const from = typeof m.from === "string" ? m.from : `${m.from.name} <${m.from.email}>`;
    const r = await fetch("https://api.resend.com/emails", { method: "POST",
      headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers: m.headers }) });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r.json();
  };
  return null;
}
type Row = { id: number; to_email: string; template: string; payload: string };

// Each email leaves from the address whose job it is (owner 2026-12-24); all of them are read in Studio's Inbox.
const NEWS = { email: "news@golidee.com", name: "Esiah at GOLIDE", role: "Founder, GOLIDE", why: "You get this because you signed up at golidee.com." };
const DESKS: Record<string, typeof NEWS> = {
  receipt: { email: "billing@golidee.com", name: "GOLIDE Billing", role: "Payments and refunds", why: "This is the receipt for a payment you made at golidee.com." },
  "pay-alert": { email: "billing@golidee.com", name: "GOLIDE Billing", role: "Payments", why: "Your own alert: a payment needs a look." },
  "weekly-report": { email: "admin@golidee.com", name: "GOLIDE", role: "Weekly report", why: "Your own report." },
};
const GOCLIP = { email: "support@golidee.com", name: "Esiah at GOLIDE", role: "GoClip", why: "You get this because you use GoClip." };
const deskOf = (template: string) => DESKS[template] || (template.startsWith("goclip-") ? GOCLIP : NEWS);
const SITE = "https://golidee.com";
const BATCH = 40; // per run; 6 runs an hour keeps well inside the daily quota
const ROOM = 80; // the free plan sends 100 a day: after 80 only receipts and alerts go, the rest waits for tomorrow

type Studio = { opened(): Promise<string>; due(): Promise<{ id: string; email: string; template: string; data: GoclipMail }[]>; taken(ids: string[]): Promise<number> };
/** GoClip's emails that are due now, into the outbox. The id travels in the payload, so an email asked for twice is queued once. */
export async function queueGoclip(env: { DB: D1Database; GOCLIP_MAIL?: Studio }) {
  if (!env.GOCLIP_MAIL) return 0;
  const due = await env.GOCLIP_MAIL.due(), now = Date.now(), opened = Date.parse(await env.GOCLIP_MAIL.opened());
  // before it opens, whoever leaves an email or signs up for GoClip hears at once that he is on the list (owner 2026-12-31: "no email was received, not even the sign up email")
  if (Number.isNaN(opened) && now < Date.parse("2027-01-01T00:00:00+02:00")) await env.DB.prepare(`INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at)
    SELECT l.email, 'goclip-listed', json_object('name', l.name, 'plan', 'free', 'account', l.first_source LIKE 'signup/%'), ?1, ?1 FROM golide_leads l WHERE l.offer = 'goclip' AND COALESCE(l.status, '') <> 'unsubscribed'
      AND NOT EXISTS (SELECT 1 FROM golide_outbox o WHERE o.to_email = l.email AND o.template IN ('goclip-listed', 'goclip-welcome'))`).bind(now).run();
  // the waiting list hears it the moment GoClip opens (1 January 2027, 00:00 in Lusaka)
  if (now - opened < 2 * 86400000) await env.DB.prepare(`INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at)
    SELECT l.email, 'goclip-live', json_object('name', l.name, 'plan', 'free'), ?1, ?1 FROM golide_leads l WHERE l.offer = 'goclip' AND COALESCE(l.status, '') <> 'unsubscribed'
      AND l.created_at < ?2 AND NOT EXISTS (SELECT 1 FROM golide_outbox o WHERE o.to_email = l.email AND o.template IN ('goclip-live', 'goclip-welcome'))`).bind(now, opened).run();
  if (!due.length) return 0;
  await env.DB.batch(due.map((m) => env.DB.prepare(`INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at)
    SELECT ?1, ?2, ?3, ?4, ?4 WHERE NOT EXISTS (SELECT 1 FROM golide_outbox WHERE to_email = ?1 AND template = ?2 AND (json_extract(payload, '$.id') = ?5 OR ?2 = 'goclip-live'))`)
    .bind(m.email, m.template, JSON.stringify({ id: m.id, ...m.data }), now, m.id)));
  await env.GOCLIP_MAIL.taken(due.map((m) => m.id));
  return due.length;
}

export async function unsubToken(email: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${email.toLowerCase()}|golide-unsubscribe-v1`));
  return Array.from(new Uint8Array(d)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Subject + body per template. payload carries offer/tool/role/source from the capture.
function render(template: string, data: Record<string, unknown>): { subject: string; body: string } | null {
  const tool = String(data.tool || "");
  const toolUrl = tool ? `${SITE}/ai-tools/${tool}` : `${SITE}/ai-tools`;
  if (template.startsWith("goclip-")) return goclipMail(template, data as GoclipMail);
  switch (template) {
    case "welcome-pack": return { subject: "Your 12 AI workflow packs are open", body:
      h("Your 12 workflow packs are open.") + p("Every GOLIDE workflow as a printable pack with the steps, the exact prompts and the tools.") + btn(`${SITE}/packs`, "Open the packs") +
      p("Start with the one closest to what you need this week. Reply to this email and tell me what you are working on; I read every reply.") };
    case "tool-walkthrough": return { subject: tool ? `How to get the most out of ${tool}` : "The one tool to start with", body:
      h("The prompt makes the tool.") + p("Most people try a tool once, get an average result and leave. The difference is the prompt and the order of steps.") +
      p("The tool page has the features that matter, real prices and the limits nobody mentions.") + btn(toolUrl, "See the tool page") };
    case "second-tool": return { subject: "The tool that pairs with it", body:
      h("One tool is rarely the whole job.") + p("No single AI tool does the whole job. Every GOLIDE workflow pairs 3 to 5 tools so each does what it is best at.") + btn(`${SITE}/workflows`, "See the workflows") };
    case "our-product": return { subject: "Want the premium version?", body:
      h("The premium version is $7 a month.") + p("GOLIDE Pro gives you the 3D icon video pack, every new block and template as it ships, and premium packs, for $7 a month.") + btn(`${SITE}/pricing`, "See GOLIDE Pro") };
    case "case-study": return { subject: "From topic to published in one afternoon", body:
      h("From a topic to a finished video in one afternoon.") + p("The faceless video workflow: research with Perplexity, script with Claude, voice with ElevenLabs, visuals in Canva, edit in CapCut. That is how every GOLIDE explainer is made.") +
      btn(`${SITE}/workflows/faceless-youtube-video`, "Follow the workflow") };
    case "done-for-you": return { subject: "Rather have it set up for you?", body:
      h("We can set it up for you.") + p("If you would rather skip the setup, we do it: one workflow set up in your accounts in 3 days for $49, or three workflows plus an automation for $149.") +
      btn(`${SITE}/pricing`, "See the packages") };
    case "whats-new": return { subject: "New on GOLIDE this week", body:
      h("New on GOLIDE this week.") + p("New tools, price changes and the workflow of the week are all on the site. Comparisons are updated as prices change.") + btn(`${SITE}/compare`, "See the comparisons") };
    case "weekly-report": return { subject: `GOLIDE week ending ${String(data.week_ending || "")}`, body:
      h("Your week at GOLIDE") + p(`The 7 days to ${new Date(String(data.week_ending) + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`) + figures([["Visitors", safe(data.visitors)], ["Leads", safe(data.leads)], ["Tool clicks", safe(data.tool_clicks)], ["Sales", safe(data.sales)], ["Money in", `$${safe(data.revenue_usd)}`], ["Messages sent", safe(data.outbound_sent)]]) +
      facts([["Tool clicked most", safe(toolById(String(data.top_tool))?.name || data.top_tool)], ["Page read most", data.top_page === "/" ? "Home page" : safe(data.top_page)]]) + `<div style="height:16px;line-height:16px">&nbsp;</div>` + btn(`${SITE}/admin/business?days=7`, "Open the cockpit") };
    case "pay-alert": { return { subject: `Payment to check: ${String(data.what || "").slice(0, 90)}`, body: h(safe(data.what)) + p(safe(data.detail)) }; }
    case "receipt": return receiptMail(data as Receipt);
    default: return null;
  }
}

export async function drainOutbox(env: MailEnv) {
  const send = sender(env);
  if (!send) return { sent: 0, skipped: "no sender yet (EMAIL binding or RESEND_API_KEY)" };
  const now = Date.now();
  const today = Number((await env.DB.prepare("SELECT COUNT(*) AS n FROM golide_outbox WHERE status = 'sent' AND sent_at > ?1").bind(now - 86400000).first<{ n: number }>())?.n || 0);
  const full = env.EMAIL || today < ROOM ? 0 : 1;
  const due = await env.DB.prepare(`SELECT o.id, o.to_email, o.template, o.payload FROM golide_outbox o
      LEFT JOIN golide_leads l ON l.email = o.to_email
      LEFT JOIN golide_newsletter n ON n.email = o.to_email
      WHERE o.status = 'queued' AND o.send_after <= ?1 AND COALESCE(l.status, '') <> 'unsubscribed'
        AND COALESCE(n.status, '') <> 'unsubscribed' AND (?3 = 0 OR o.template IN ('receipt', 'pay-alert'))
      ORDER BY o.template NOT IN ('receipt', 'pay-alert'), o.send_after LIMIT ?2`).bind(now, full ? BATCH : Math.min(BATCH, env.EMAIL ? BATCH : ROOM - today), full).all<Row>().catch(() => ({ results: [] as Row[] }));
  let sent = 0;
  const guides = new Map<string, GuideRow | null>();
  for (const row of due.results || []) {
    const unsub = `${SITE}/api/unsubscribe?e=${encodeURIComponent(row.to_email)}&t=${await unsubToken(row.to_email)}`;
    // taken by one sender only: a welcome goes at once, and the 10-minute round may run in the same second
    const mine = await env.DB.prepare("UPDATE golide_outbox SET send_after = ?2 WHERE id = ?1 AND status = 'queued' AND send_after <= ?3").bind(row.id, now + 600000, now).run();
    if (!mine.meta?.changes) continue;
    let mail: { subject: string; html: string; text: string } | null = null;
    if (row.template === "guide") {   // a newsletter issue: the guide itself, laid out (worker/newsletter.ts)
      const slug = String(JSON.parse(row.payload || "{}").slug || "");
      if (!guides.has(slug)) guides.set(slug, await env.DB.prepare("SELECT slug, title, description, body, tools, published_at FROM golide_articles WHERE slug = ?1").bind(slug).first<GuideRow>());
      const g = guides.get(slug);
      if (g) mail = renderGuideEmail(g, unsub);
    } else {
      const r = render(row.template, JSON.parse(row.payload || "{}"));
      if (r) mail = { subject: r.subject, html: shell(r.body, { name: deskOf(row.template).name, role: deskOf(row.template).role, address: deskOf(row.template).email }, deskOf(row.template).why, DESKS[row.template] ? "" : unsub), text: r.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() + `\n\nUnsubscribe: ${unsub}` };
    }
    if (!mail) { await env.DB.prepare("UPDATE golide_outbox SET status = 'skipped', error = 'unknown template or guide' WHERE id = ?1").bind(row.id).run(); continue; }
    try {
      const desk = deskOf(row.template);
      await send({ to: row.to_email, from: { email: desk.email, name: desk.name }, subject: mail.subject, html: mail.html, text: mail.text,
        headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
      await env.DB.prepare("UPDATE golide_outbox SET status = 'sent', sent_at = ?2 WHERE id = ?1").bind(row.id, Date.now()).run();
      sent++;
    } catch (error) {
      await env.DB.prepare("UPDATE golide_outbox SET error = ?2, send_after = ?3 WHERE id = ?1").bind(row.id, String(error).slice(0, 300), Date.now() + 3600000).run();
    }
  }
  return { sent };
}
