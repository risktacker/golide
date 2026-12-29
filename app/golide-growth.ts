import { env } from "cloudflare:workers";
import { ADMIN_EMAILS } from "./golide-auth";

// The money and lead layer (operating plan, 15 Dec 2026). Four small D1 tables, created on first use like golide-records:
//   golide_leads       one row per email; every capture after the first updates it (source, tool, role, need).
//   golide_affiliates  one row per tool with an approved affiliate link; /go/<tool> uses it before the plain URL.
//   golide_outbox      emails waiting to go out. Cloudflare Email Sending needs Workers Paid (owner: not this month),
//                      so mail is queued here now and the sender drains it once env.EMAIL exists. Nothing is lost.
//   golide_sales       one row per sale from any lane (Whop webhook, affiliate payout import, manual).
// Outbound clicks reuse golide_events: kind = 'outbound', block_id = tool id, path = the page the click came from.

export type LeadInput = { email: string; name?: string; role?: string; need?: string; source?: string; tool?: string; offer?: string; utm?: string; country?: string };
export type LeadRow = { id: number; email: string; name: string; role: string; need: string; first_source: string; last_source: string; tool: string; offer: string; utm: string; country: string; status: string; score: number; captures: number; created_at: number; updated_at: number };

let ready: Promise<void> | null = null;

export function ensureGrowthTables() { return ensureTables(); }

function ensureTables() {
  ready ??= env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      need TEXT NOT NULL DEFAULT '',
      first_source TEXT NOT NULL DEFAULT '',
      last_source TEXT NOT NULL DEFAULT '',
      tool TEXT NOT NULL DEFAULT '',
      offer TEXT NOT NULL DEFAULT '',
      utm TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      score INTEGER NOT NULL DEFAULT 0,
      captures INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_leads_at ON golide_leads (created_at)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_affiliates (
      tool_id TEXT PRIMARY KEY NOT NULL,
      network TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL DEFAULT '',
      commission TEXT NOT NULL DEFAULT '',
      cookie_days INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'todo',
      notes TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      to_email TEXT NOT NULL,
      template TEXT NOT NULL,
      payload TEXT NOT NULL DEFAULT '{}',
      send_after INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued',
      error TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      sent_at INTEGER
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_outbox_due ON golide_outbox (status, send_after)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lane TEXT NOT NULL,
      item TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      email TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      external_id TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS golide_sales_ext ON golide_sales (lane, external_id) WHERE external_id <> ''"),
  ]).then(() => undefined, (error) => { ready = null; throw error; });
  return ready;
}

const clip = (v: string | undefined, max: number) => (v || "").trim().slice(0, max);
export const isEmail = (v: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(v) && v.length <= 254;

// Daily nurture for the first 7 days (operating plan, section E). Queued at capture; sent when Email Sending is live.
const NURTURE = ["welcome-pack", "tool-walkthrough", "second-tool", "our-product", "case-study", "done-for-you", "whats-new"];

export async function recordLead(input: LeadInput): Promise<{ id: number; isNew: boolean }> {
  await ensureTables();
  const now = Date.now();
  const email = input.email.trim().toLowerCase();
  const v = { name: clip(input.name, 80), role: clip(input.role, 40), need: clip(input.need, 500), source: clip(input.source, 200),
    tool: clip(input.tool, 60), offer: clip(input.offer, 40), utm: clip(input.utm, 200), country: clip(input.country, 2) };
  const existing = await env.DB.prepare("SELECT id FROM golide_leads WHERE email = ?1").bind(email).first<{ id: number }>();
  if (existing) {
    await env.DB.prepare(`UPDATE golide_leads SET
        name = CASE WHEN ?2 <> '' THEN ?2 ELSE name END, role = CASE WHEN ?3 <> '' THEN ?3 ELSE role END,
        need = CASE WHEN ?4 <> '' THEN ?4 ELSE need END, last_source = ?5, tool = CASE WHEN ?6 <> '' THEN ?6 ELSE tool END,
        offer = CASE WHEN ?7 <> '' THEN ?7 ELSE offer END, captures = captures + 1, score = score + 5, updated_at = ?8
      WHERE id = ?1`).bind(existing.id, v.name, v.role, v.need, v.source, v.tool, v.offer, now).run();
    return { id: existing.id, isNew: false };
  }
  const row = await env.DB.prepare(`INSERT INTO golide_leads (email, name, role, need, first_source, last_source, tool, offer, utm, country, score, created_at, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11) RETURNING id`)
    .bind(email, v.name, v.role, v.need, v.source, v.tool, v.offer, v.utm, v.country, v.need ? 20 : 10, now).first<{ id: number }>();
  if (v.offer === "goclip") return { id: row!.id, isNew: true };   // the GoClip waiting list asked for one email, not the 7 about the packs
  const day = 86400000;
  await env.DB.batch(NURTURE.map((template, i) => env.DB.prepare(
    "INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
    .bind(email, template, JSON.stringify({ offer: v.offer, tool: v.tool, role: v.role, source: v.source }), now + i * day, now)));
  return { id: row!.id, isNew: true };
}

export async function leadExists(id: number) {
  if (!Number.isInteger(id) || id <= 0) return false;
  await ensureTables();
  return !!(await env.DB.prepare("SELECT 1 AS ok FROM golide_leads WHERE id = ?1").bind(id).first());
}

export async function affiliateUrl(toolId: string): Promise<string | null> {
  await ensureTables();
  const row = await env.DB.prepare("SELECT url FROM golide_affiliates WHERE tool_id = ?1 AND status = 'live' AND url <> ''").bind(toolId).first<{ url: string }>();
  return row?.url || null;
}

// Tools GOLIDE has an approved affiliate link for (owner 2026-12-22: "put those we are in on top"). Listed first, with a
// "Partner" label, wherever tools are listed; a newly approved tool moves up by itself. No table, no partners.
export async function partnerIds(): Promise<string[]> {
  try {
    await ensureTables();
    const { results } = await env.DB.prepare("SELECT tool_id FROM golide_affiliates WHERE status = 'live' AND url <> '' ORDER BY tool_id").all<{ tool_id: string }>();
    return (results || []).map((r) => r.tool_id);
  } catch { return []; }
}

export async function bumpLeadForClick(leadId: number, toolId: string) {
  if (!leadId) return;
  await ensureTables();
  await env.DB.prepare("UPDATE golide_leads SET score = score + 3, tool = ?2, status = CASE WHEN status = 'new' THEN 'engaged' ELSE status END, updated_at = ?3 WHERE id = ?1")
    .bind(leadId, toolId, Date.now()).run();
}

/** The way from a visit to a sale between two moments (created_at in ms). */
export async function getPath(from: number, to: number) {
  await ensureTables();
  // the owner's own accounts and test checkouts are not customers
  const his = `lower(email) NOT IN (${[...ADMIN_EMAILS].map((e) => `'${e}'`).join(",")})`;
  const n = (sql: string) => env.DB.prepare(sql).bind(from, to).first<{ n: number | null }>().then((r) => r?.n || 0, () => 0);
  const [visits, accounts, checkouts, paid, cents] = await Promise.all([
    n("SELECT COUNT(DISTINCT visitor) AS n FROM golide_events WHERE kind = 'view' AND created_at >= ?1 AND created_at < ?2"),
    n(`SELECT COUNT(*) AS n FROM golide_users WHERE first_seen_at >= ?1 AND first_seen_at < ?2 AND ${his}`),
    n(`SELECT COUNT(*) AS n FROM golide_orders WHERE created_at >= ?1 AND created_at < ?2 AND ${his}`),
    n(`SELECT COUNT(*) AS n FROM golide_orders WHERE status = 'paid' AND paid_at >= ?1 AND paid_at < ?2 AND ${his}`),
    n("SELECT SUM(amount_cents) AS n FROM golide_sales WHERE created_at >= ?1 AND created_at < ?2"),
  ]);
  return { visits, accounts, checkouts, paid, cents };
}

// Everything /admin/business shows.
const DAY = "date(created_at / 1000, 'unixepoch', '+2 hours')";
export async function getBusiness(days = 30) {
  await ensureTables();
  const since = Date.now() - days * 86400000;
  const all = <T>(sql: string, ...bind: unknown[]) => env.DB.prepare(sql).bind(...bind).all<T>().then((r) => r.results || []);
  const [visitors, leadsByDay, clicksByDay, clicksByTool, leadsBySource, leads, outbox, sales, affiliates, clickPages] = await Promise.all([
    all<{ day: string; u: number }>(`SELECT ${DAY} AS day, COUNT(DISTINCT visitor) AS u FROM golide_events WHERE kind = 'view' AND created_at >= ?1 GROUP BY day`, since),
    all<{ day: string; n: number }>(`SELECT ${DAY} AS day, COUNT(*) AS n FROM golide_leads WHERE created_at >= ?1 GROUP BY day`, since),
    all<{ day: string; n: number }>(`SELECT ${DAY} AS day, COUNT(*) AS n FROM golide_events WHERE kind = 'outbound' AND created_at >= ?1 AND visitor IN (SELECT visitor FROM golide_events WHERE kind = 'view' AND created_at >= ?1) GROUP BY day`, since),
    all<{ tool: string; n: number; u: number }>(`SELECT block_id AS tool, COUNT(*) AS n, COUNT(DISTINCT visitor) AS u FROM golide_events WHERE kind = 'outbound' AND created_at >= ?1 AND visitor IN (SELECT visitor FROM golide_events WHERE kind = 'view' AND created_at >= ?1) GROUP BY block_id ORDER BY n DESC LIMIT 40`, since),
    all<{ source: string; n: number }>(`SELECT first_source AS source, COUNT(*) AS n FROM golide_leads WHERE created_at >= ?1 GROUP BY first_source ORDER BY n DESC LIMIT 25`, since),
    all<LeadRow>("SELECT * FROM golide_leads ORDER BY updated_at DESC LIMIT 300"),
    all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM golide_outbox GROUP BY status"),
    all<{ lane: string; n: number; cents: number }>("SELECT lane, COUNT(*) AS n, SUM(amount_cents) AS cents FROM golide_sales WHERE created_at >= ?1 GROUP BY lane", since),
    all<{ tool_id: string; network: string; status: string; commission: string }>("SELECT tool_id, network, status, commission FROM golide_affiliates ORDER BY status, tool_id"),
    all<{ path: string; n: number }>(`SELECT path, COUNT(*) AS n FROM golide_events WHERE kind = 'outbound' AND created_at >= ?1 AND visitor IN (SELECT visitor FROM golide_events WHERE kind = 'view' AND created_at >= ?1) GROUP BY path ORDER BY n DESC LIMIT 15`, since),
  ]);
  const safe = <T>(sql: string) => env.DB.prepare(sql).all<T>().then((r) => r.results || [], () => [] as T[]);
  const [orders, requests] = await Promise.all([
    safe<{ id: string; offer_id: string; email: string; amount_cents: number; interval: string; status: string; note: string; created_at: number; paid_at: number | null }>(
      "SELECT id, offer_id, email, amount_cents, interval, status, note, created_at, paid_at FROM golide_orders ORDER BY created_at DESC LIMIT 100"),
    safe<{ id: number; email: string; kind: string; workflow: string; details: string; status: string; created_at: number }>(
      "SELECT * FROM golide_requests ORDER BY created_at DESC LIMIT 100"),
  ]);
  return { visitors, leadsByDay, clicksByDay, clicksByTool, leadsBySource, leads, outbox, sales, affiliates, clickPages, orders, requests };
}

export const LEAD_COOKIE = "golide_lead";
