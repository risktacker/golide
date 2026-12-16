// The GOLIDE newsletter (owner 2026-12-16): every guide we publish goes out as an email to everyone who signed up
// (free account or a lead capture), laid out like the good AI newsletters (Futurepedia's is the bar): a masthead, a
// short note from Esiah, the guide itself with its tools' real logos, and then the EXACT place on golidee.com to do
// the work: the workflow that uses these tools and each tool's own page, never just the home page. Links carry
// utm_source=newsletter so the cockpit sees what each issue brought.
//
// Runs on the site's 10-minute cron: subscribers are synced from golide_leads and golide_users, the newest guide not
// yet sent becomes an issue and one outbox row per subscriber is queued; the mailer sends them within its daily cap.
import { TOOLS, WORKFLOWS, type Tool, type Workflow } from "../app/ai/data";

type D1 = D1Database;
export type GuideRow = { slug: string; title: string; description: string; body: string; tools: string; published_at: number };

const SITE = "https://golidee.com";
// GOLIDE's own colours, the site's tokens (owner 2026-12-16: "theme colour for GOLIDE"): ink #0b0c10, paper #f9f9fa,
// gold #e9c46a on dark, deep gold #9d781f for gold text on white (readable), gold-ink #1a1407 on gold buttons.
const SKY = "#9d781f", GOLD = "#e9c46a", GOLD_INK = "#1a1407", INK = "#0b0c10", INK2 = "#4a4d57", TINT = "#fbf6e9", LINE = "#ece6d6";
const FONT = "Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

let ready: Promise<unknown> | null = null;
export function ensureNewsletter(db: D1) {
  return (ready ??= db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS golide_newsletter (email TEXT PRIMARY KEY NOT NULL, source TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'subscribed', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS golide_issues (slug TEXT PRIMARY KEY NOT NULL, subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued', recipients INTEGER NOT NULL DEFAULT 0, queued_at INTEGER NOT NULL)`),
  ]).catch((e: unknown) => { ready = null; throw e; }));
}

/** Everyone who signed up is a subscriber; anyone who unsubscribed anywhere stays out. */
export async function syncSubscribers(db: D1, now = Date.now()) {
  await ensureNewsletter(db);
  await db.batch([
    db.prepare(`INSERT OR IGNORE INTO golide_newsletter (email, source, status, created_at, updated_at)
      SELECT lower(trim(email)), 'lead:' || first_source, CASE WHEN status = 'unsubscribed' THEN 'unsubscribed' ELSE 'subscribed' END, created_at, ?1
      FROM golide_leads WHERE email LIKE '%@%'`).bind(now),
    db.prepare(`INSERT OR IGNORE INTO golide_newsletter (email, source, status, created_at, updated_at)
      SELECT lower(trim(email)), 'account:' || signup_method, 'subscribed', first_seen_at, ?1 FROM golide_users WHERE email LIKE '%@%'`).bind(now),
    db.prepare(`UPDATE golide_newsletter SET status = 'unsubscribed', updated_at = ?1 WHERE status = 'subscribed'
      AND email IN (SELECT lower(trim(email)) FROM golide_leads WHERE status = 'unsubscribed')`).bind(now),
  ]).catch(() => undefined);   // golide_leads / golide_users may not exist on a fresh database
}

/** The newest guide not yet sent becomes an issue. The first time, only the newest guide goes (no backlog flood). */
export async function queueIssues(db: D1, now = Date.now()) {
  await syncSubscribers(db, now);
  const latest = await db.prepare(`SELECT a.slug, a.title, a.published_at FROM golide_articles a
      LEFT JOIN golide_issues i ON i.slug = a.slug
      WHERE a.status = 'published' AND i.slug IS NULL AND a.published_at <= ?1 ORDER BY a.published_at DESC LIMIT 1`)
    .bind(now).first<{ slug: string; title: string; published_at: number }>().catch(() => null);
  if (!latest) return { queued: 0 };
  const any = await db.prepare("SELECT COUNT(*) AS n FROM golide_issues").first<{ n: number }>();
  if (!any?.n) {   // first run: older guides are marked as done so they never all arrive at once
    await db.prepare(`INSERT OR IGNORE INTO golide_issues (slug, subject, status, recipients, queued_at)
      SELECT slug, title, 'skipped', 0, ?1 FROM golide_articles WHERE slug <> ?2`).bind(now, latest.slug).run();
  }
  const subs = await db.prepare("SELECT COUNT(*) AS n FROM golide_newsletter WHERE status = 'subscribed'").first<{ n: number }>();
  await db.batch([
    db.prepare(`INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at)
      SELECT email, 'guide', ?1, ?2, ?2 FROM golide_newsletter WHERE status = 'subscribed'`)
      .bind(JSON.stringify({ slug: latest.slug }), now),
    db.prepare("INSERT INTO golide_issues (slug, subject, status, recipients, queued_at) VALUES (?1, ?2, 'queued', ?3, ?4)")
      .bind(latest.slug, latest.title, subs?.n || 0, now),
  ]);
  return { queued: subs?.n || 0, slug: latest.slug };
}

// ---- the email ------------------------------------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const logoOf = (t: Tool) => `https://www.google.com/s2/favicons?domain=${new URL(t.url).hostname}&sz=128`;

/** Every link absolute and tagged, so the reader lands on the exact page and we see which issue sent them. */
export function track(href: string, slug: string, place: string) {
  const u = new URL(href, SITE);
  if (u.hostname.endsWith("golidee.com")) {
    u.searchParams.set("utm_source", "newsletter");
    u.searchParams.set("utm_medium", "email");
    u.searchParams.set("utm_campaign", slug);
    u.searchParams.set("utm_content", place);
  }
  return u.toString();
}

function inline(s: string, slug: string) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, `<strong style="color:${INK}">$1</strong>`)
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g, (_m, t, u) =>
      `<a href="${esc(track(u.replace(/&amp;/g, "&"), slug, "body"))}" style="color:${SKY};font-weight:600;text-decoration:underline">${t}</a>`);
}

const P = `margin:0 0 16px;font:16px/1.65 ${FONT};color:${INK2}`;

/** The guide's Markdown in email-safe HTML: headings, lists, tips, pictures ![alt](src), bold and links. */
export function bodyHtml(md: string, slug: string) {
  const out: string[] = []; let list: "ul" | "ol" | null = null; let n = 0; let para: string[] = [];
  const close = () => { if (list) { out.push(`</table>`); list = null; } };
  const flush = () => { if (para.length) { out.push(`<p style="${P}">${inline(para.join(" "), slug)}</p>`); para = []; } close(); };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd(); let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      flush();
      out.push(`<img src="${esc(new URL(m[2], SITE).toString())}" alt="${esc(m[1])}" width="536" style="display:block;width:100%;max-width:536px;height:auto;border-radius:12px;border:1px solid ${LINE};margin:4px 0 18px">`);
      continue;
    }
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      flush();
      const big = m[1].length <= 2;
      out.push(`<h${big ? 2 : 3} style="margin:${big ? "30px 0 12px" : "22px 0 10px"};font:700 ${big ? 22 : 18}px/1.3 ${FONT};color:${INK};letter-spacing:-.01em">${inline(m[2], slug)}</h${big ? 2 : 3}>`);
      continue;
    }
    if ((m = line.match(/^>\s?(.*)$/))) {
      flush();
      out.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px"><tr><td style="background:${TINT};border-left:4px solid ${GOLD};border-radius:8px;padding:14px 16px;font:15px/1.6 ${FONT};color:${INK}"><b style="color:${SKY}">Tip</b>&nbsp; ${inline(m[1].replace(/^\s*(\*\*)?tip:?(\*\*)?\s*/i, ""), slug)}</td></tr></table>`);
      continue;
    }
    if ((m = line.match(/^[-*]\s+(.*)$/)) || (m = line.match(/^\d+\.\s+(.*)$/))) {
      const kind = /^\d/.test(line) ? "ol" : "ul";
      if (para.length) { out.push(`<p style="${P}">${inline(para.join(" "), slug)}</p>`); para = []; }
      if (list !== kind) { close(); out.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px">`); list = kind; n = 0; }
      n += 1;
      const mark = kind === "ol"
        ? `<span style="display:inline-block;width:24px;height:24px;border-radius:12px;background:${GOLD};color:${GOLD_INK};font:700 13px/24px ${FONT};text-align:center">${n}</span>`
        : `<span style="display:inline-block;width:8px;height:8px;border-radius:4px;background:${GOLD};margin-top:9px"></span>`;
      out.push(`<tr><td width="34" valign="top" style="padding:2px 0 10px">${mark}</td><td style="padding:0 0 10px;font:16px/1.6 ${FONT};color:${INK2}">${inline(m[1], slug)}</td></tr>`);
      continue;
    }
    close();
    para.push(line.trim());
  }
  flush();
  return out.join("\n");
}

const ids = (tools: string) => tools.split(",").map((s) => s.trim()).filter(Boolean);
export const toolsOf = (g: GuideRow) => ids(g.tools).map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is Tool => !!t);

/** The workflow on golidee.com that does the job with these tools (most tools in common), so the reader goes straight
 * to the work, not to a landing page. */
export function workflowFor(g: GuideRow): Workflow | undefined {
  const want = new Set(ids(g.tools));
  const words = new Set(`${g.title} ${g.description}`.toLowerCase().match(/[a-z]{4,}/g) || []);
  let best: Workflow | undefined; let score = 0;
  for (const w of WORKFLOWS) {
    const used = new Set(w.steps.map((s) => s.tool));
    let s = [...want].filter((t) => used.has(t)).length * 10;
    s += (`${w.title} ${w.summary}`.toLowerCase().match(/[a-z]{4,}/g) || []).filter((x) => words.has(x)).length;
    if (s > score) { score = s; best = w; }
  }
  return score >= 10 ? best : undefined;
}

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 4px"><tr><td style="background:${GOLD};border-radius:10px"><a href="${esc(href)}" style="display:inline-block;padding:13px 22px;font:700 15px/1 ${FONT};color:${GOLD_INK};text-decoration:none">${label} &rarr;</a></td></tr></table>`;

const section = (eyebrow: string, inner: string) =>
  `<tr><td style="padding:0 32px"><div style="height:1px;background:${LINE};margin:8px 0 26px"></div>
  <p style="margin:0 0 8px;font:700 12px/1 ${FONT};letter-spacing:.12em;text-transform:uppercase;color:${SKY}">${eyebrow}</p>${inner}</td></tr>`;

/** The email carries the guide's opening and its first section (the short answer), about 230 words at most; the rest
 * is one click away on golidee.com (owner 2026-12-16: "that newsletter is long... giving it all with no reason to
 * need another thing"). Cut at a whole paragraph or list item, never mid-sentence. */
export function teaser(md: string, most = 230) {
  const out: string[] = []; let words = 0; let h2 = 0;
  for (const block of md.split(/\n\s*\n/)) {
    if (/^#{1,2}\s/.test(block.trim()) && ++h2 > 1) break;
    const lines = block.split("\n"); const keep: string[] = [];
    for (const line of lines) {
      const n = line.split(/\s+/).filter(Boolean).length;
      if (words + n > most && out.length + keep.length > 1) return [...out, keep.join("\n")].filter(Boolean).join("\n\n");
      keep.push(line); words += n;
    }
    out.push(keep.join("\n"));
  }
  return out.join("\n\n");
}

export function renderGuideEmail(g: GuideRow, unsub: string) {
  const tools = toolsOf(g);
  const wf = workflowFor(g);
  const guideUrl = track(`/guides/${g.slug}`, g.slug, "read-online");
  const logos = tools.slice(0, 5).map((t) =>
    `<td style="padding:0 6px"><img src="${esc(logoOf(t))}" width="52" height="52" alt="${esc(t.name)}" style="display:block;width:52px;height:52px;border-radius:14px;background:#fff;border:1px solid ${LINE};padding:6px"></td>`).join("");
  const hero = tools.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 22px">
    <tr><td align="center" style="background:linear-gradient(135deg,#fffdf7,#f6ecd2);background-color:${TINT};border:1px solid ${LINE};border-radius:16px;padding:26px 12px">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>${logos}</tr></table>
    <p style="margin:14px 0 0;font:600 13px/1.4 ${FONT};color:${INK2}">${tools.map((t) => esc(t.name)).join(" &middot; ")}</p></td></tr></table>` : "";

  const doIt: string[] = [];
  if (wf) {
    const steps = wf.steps.slice(0, 6).map((s, i) => {
      const t = TOOLS.find((x) => x.id === s.tool);
      return `<tr><td width="30" valign="top" style="padding:0 0 8px;font:700 13px/22px ${FONT};color:${SKY}">${i + 1}</td>
        <td style="padding:0 0 8px;font:15px/22px ${FONT};color:${INK}">${esc(s.title)}${t ? ` <span style="color:${INK2}">with ${esc(t.name)}</span>` : ""}</td></tr>`;
    }).join("");
    doIt.push(section("Do it now, step by step", `<h2 style="margin:0 0 6px;font:700 21px/1.3 ${FONT};color:${INK}">${esc(wf.title)}</h2>
      <p style="margin:0 0 14px;font:14px/1.5 ${FONT};color:${INK2}">${esc(wf.summary)} &middot; ${wf.minutes} min &middot; ${wf.level}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px">${steps}</table>
      ${button(track(`/workflows/${wf.slug}`, g.slug, "workflow"), "Open the workflow with the prompts")}
      <p style="margin:10px 0 22px;font:13px/1.5 ${FONT};color:${INK2}">Every step, the exact prompt to paste and the tool to use. Free with a GOLIDE account.</p>`));
  }
  if (tools.length) {
    const cards = tools.slice(0, 4).map((t) => `<tr><td style="padding:0 0 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-radius:12px"><tr>
      <td width="64" valign="top" style="padding:14px 0 14px 14px"><img src="${esc(logoOf(t))}" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border-radius:10px"></td>
      <td style="padding:14px 14px 14px 12px"><p style="margin:0 0 3px;font:700 16px/1.3 ${FONT};color:${INK}">${esc(t.name)}</p>
      <p style="margin:0 0 8px;font:14px/1.5 ${FONT};color:${INK2}">${esc(t.bestFor)}</p>
      <a href="${esc(track(`/ai-tools/${t.id}`, g.slug, `tool-${t.id}`))}" style="font:700 14px/1 ${FONT};color:${SKY};text-decoration:none">Prices, limits and how to use it &rarr;</a></td></tr></table></td></tr>`).join("");
    doIt.push(section("The tools in this guide", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 14px">${cards}</table>`));
  }
  doIt.push(section("Free on GOLIDE", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:2px 0 26px">
    <tr><td style="background:${INK};border-radius:16px;padding:24px">
    <p style="margin:0 0 6px;font:700 19px/1.3 ${FONT};color:#fff">12 workflow packs with every prompt</p>
    <p style="margin:0 0 16px;font:15px/1.55 ${FONT};color:#c9cbd2">Printable step-by-step packs for videos, research, landing pages, apps and automations. Free with your account.</p>
    <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${GOLD};border-radius:10px"><a href="${esc(track("/packs", g.slug, "packs"))}" style="display:inline-block;padding:12px 20px;font:700 15px/1 ${FONT};color:${GOLD_INK};text-decoration:none">Get the free packs &rarr;</a></td></tr></table>
    </td></tr></table>`));

  const subject = g.title;
  const pre = g.description;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><title>${esc(subject)}</title>
<style>@media (max-width:620px){.wrap{width:100%!important;border-radius:0!important}.pad{padding-left:20px!important;padding-right:20px!important}h1{font-size:26px!important}}</style></head>
<body style="margin:0;padding:0;background:#f2f1ee">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f1ee"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#fff;border-radius:18px;overflow:hidden">
<tr><td style="padding:0"><a href="${esc(track("/", g.slug, "masthead"))}"><img src="${SITE}/email/masthead.png" width="600" alt="GOLIDE: AI guides that get the job done" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>
<tr><td class="pad" style="padding:28px 32px 6px">
<p style="${P}">${esc(g.description)}</p>
<p style="margin:0 0 4px;font:600 15px/1.5 ${FONT};color:${INK}">&ndash; Esiah</p>
<p style="margin:0 0 22px;font:13px/1.5 ${FONT};color:${INK2}"><a href="${esc(guideUrl)}" style="color:${INK2}">Read this guide on golidee.com</a></p>
</td></tr>
<tr><td class="pad" style="padding:0 32px"><div style="height:1px;background:${LINE};margin:0 0 26px"></div>
<p style="margin:0 0 8px;font:700 12px/1 ${FONT};letter-spacing:.12em;text-transform:uppercase;color:${SKY}">GOLIDE Guide</p>
<h1 style="margin:0 0 18px;font:800 30px/1.2 ${FONT};color:${INK};letter-spacing:-.02em">${esc(g.title)}</h1>
${hero}
${bodyHtml(teaser(g.body), g.slug)}
${button(guideUrl.replace("read-online", "read-full"), "Read the full guide")}
<p style="margin:10px 0 24px;font:13px/1.5 ${FONT};color:${INK2}">${Math.max(2, Math.round(g.body.split(/\s+/).length / 230))} min read &middot; real prices, limits and which one to pick</p>
</td></tr>
${doIt.join("\n")}
<tr><td class="pad" style="padding:6px 32px 30px;background:#f9f9fa;border-top:1px solid ${LINE}">
<img src="${SITE}/email/wordmark-dark.png" height="22" alt="GOLIDE" style="display:block;height:22px;width:auto;margin:22px 0 12px">
<p style="margin:0 0 6px;font:13px/1.6 ${FONT};color:${INK2}">You get this because you signed up at golidee.com. Reply to this email with what you are working on; Esiah reads every reply.</p>
<p style="margin:0;font:12px/1.6 ${FONT};color:#8a8d96">GOLIDE &middot; Lusaka, Zambia &middot; <a href="${esc(unsub)}" style="color:#8a8d96">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `${g.title}\n\n${g.description}\n\n${g.body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, t, u) => `${t} (${track(u, g.slug, "text")})`).replace(/\*\*/g, "")}\n\n`
    + (wf ? `Do it now, step by step: ${track(`/workflows/${wf.slug}`, g.slug, "workflow")}\n` : "")
    + `Read online: ${guideUrl}\n\nUnsubscribe: ${unsub}`;
  return { subject, html, text };
}
