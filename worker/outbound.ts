// Outbound engine (operating plan, steps 18-20). Prospects come from the Partner Engine (partner_prospects). Once a
// prospect is marked APPROVED (in the Partner Engine screen) with an email in `contact`, this queues a 4-step sequence
// (day 0, 3, 7, 14) into golide_outbox as outreach-0..3. A reply (status REPLIED/WON/LOST in partner_prospects) stops
// the remaining steps. Sending is separate from transactional mail on purpose: cold email must never go out from
// golidee.com. It drains only when an OUTBOUND_EMAIL binding (the outbound domain) exists, at OUTBOUND_DAILY_CAP a day.
//   warm-up: set OUTBOUND_DAILY_CAP to 30 in week 1, 90 in week 2, 150 from week 3 (3 mailboxes x 10/30/50).

type Mail = { to: string; from: { email: string; name: string }; subject: string; html: string; text: string; headers?: Record<string, string> };
type OutEnv = { DB: D1Database; OUTBOUND_EMAIL?: { send(m: Mail): Promise<unknown> }; OUTBOUND_FROM?: string; OUTBOUND_DAILY_CAP?: string };
const DAY = 86400000;

export async function queueSequences(env: OutEnv) {
  const rows = await env.DB.prepare(`SELECT id, name, contact, outreach_message, personal_hook FROM partner_prospects
      WHERE status = 'APPROVED' AND instr(contact, '@') > 0
      AND NOT EXISTS (SELECT 1 FROM golide_outbox o WHERE o.template = 'outreach-0' AND o.to_email = lower(trim(partner_prospects.contact)))
      LIMIT 200`).all<{ id: string; name: string; contact: string; outreach_message: string; personal_hook: string }>().catch(() => ({ results: [] as never[] }));
  const now = Date.now();
  const stmts = [];
  for (const p of rows.results || []) {
    const to = p.contact.trim().toLowerCase();
    const payload = JSON.stringify({ prospect: p.id, name: p.name, message: p.outreach_message, hook: p.personal_hook });
    [0, 3, 7, 14].forEach((d, i) => stmts.push(env.DB.prepare("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(to, `outreach-${i}`, payload, now + d * DAY, now)));
    stmts.push(env.DB.prepare("UPDATE partner_prospects SET status = 'SEQUENCED', updated_at = ?2 WHERE id = ?1").bind(p.id, now));
  }
  if (stmts.length) await env.DB.batch(stmts);
  // Stop sequences for anyone who answered.
  await env.DB.prepare(`UPDATE golide_outbox SET status = 'stopped' WHERE status = 'queued' AND template LIKE 'outreach-%'
      AND to_email IN (SELECT lower(trim(contact)) FROM partner_prospects WHERE status IN ('REPLIED', 'WON', 'LOST', 'DO_NOT_CONTACT'))`).run().catch(() => undefined);
  return { queued: (rows.results || []).length };
}

function render(step: number, d: { name?: string; message?: string; hook?: string }) {
  const first = (d.name || "").split(" ")[0] || "there";
  const bodies = [
    d.message || `Hi ${first},\n\n${d.hook ? d.hook + "\n\n" : ""}I run GOLIDE (golidee.com), where creators and founders pick the right AI tool for a job. Would a partnership be useful to you?\n\nEsiah`,
    `Hi ${first}, just checking this reached you. Happy to send details if it is useful.\n\nEsiah`,
    `Hi ${first}, one more note: the details are at golidee.com/list-your-tool and golidee.com/pricing. A one-line reply either way helps.\n\nEsiah`,
    `Hi ${first}, I will stop here. If timing changes, reply any time.\n\nEsiah`,
  ];
  const subject = step === 0 ? `Quick question, ${first}` : `Re: Quick question, ${first}`;
  const text = bodies[step] || bodies[3];
  return { subject, text, html: text.split("\n").map((l) => (l ? `<p style="margin:0 0 10px">${l}</p>` : "")).join("") };
}

export async function drainOutbound(env: OutEnv) {
  if (!env.OUTBOUND_EMAIL || !env.OUTBOUND_FROM) return { sent: 0, skipped: "no outbound domain yet" };
  const cap = Math.max(0, Math.min(150, Number(env.OUTBOUND_DAILY_CAP || 30)));
  const since = Date.now() - DAY;
  const today = await env.DB.prepare("SELECT COUNT(*) AS n FROM golide_outbox WHERE template LIKE 'outreach-%' AND status = 'sent' AND sent_at >= ?1").bind(since).first<{ n: number }>();
  const room = Math.min(25, cap - (today?.n || 0)); // spread across the day: at most 25 per 10-minute run
  if (room <= 0) return { sent: 0, skipped: "daily cap reached" };
  const due = await env.DB.prepare("SELECT id, to_email, template, payload FROM golide_outbox WHERE status = 'queued' AND template LIKE 'outreach-%' AND send_after <= ?1 ORDER BY send_after LIMIT ?2")
    .bind(Date.now(), room).all<{ id: number; to_email: string; template: string; payload: string }>();
  let sent = 0;
  for (const row of due.results || []) {
    const r = render(Number(row.template.split("-")[1]), JSON.parse(row.payload || "{}"));
    try {
      await env.OUTBOUND_EMAIL.send({ to: row.to_email, from: { email: env.OUTBOUND_FROM, name: "Esiah Kapinga" }, ...r,
        text: r.text + "\n\nIf you'd rather not hear from me, reply 'no' and I won't write again." });
      await env.DB.prepare("UPDATE golide_outbox SET status = 'sent', sent_at = ?2 WHERE id = ?1").bind(row.id, Date.now()).run();
      sent++;
    } catch (e) {
      await env.DB.prepare("UPDATE golide_outbox SET error = ?2, send_after = ?3 WHERE id = ?1").bind(row.id, String(e).slice(0, 300), Date.now() + 3600000).run();
    }
  }
  return { sent };
}
