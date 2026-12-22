// Monday report (operating plan, step 24): last 7 days in numbers, saved to golide_reports (shown on /admin/business)
// and queued as an email to the owner (goes out once Email Sending is live).
type RepEnv = { DB: D1Database; OWNER_EMAIL?: string };

export async function weeklyReport(env: RepEnv) {
  const since = Date.now() - 7 * 86400000;
  const one = <T>(sql: string) => env.DB.prepare(sql).bind(since).first<T>().catch(() => null);
  const [visitors, leads, clicks, sales, outbound, topTool, topPage] = await Promise.all([
    one<{ n: number }>("SELECT COUNT(DISTINCT visitor || date(created_at/1000,'unixepoch')) AS n FROM golide_events WHERE kind = 'view' AND created_at >= ?1"),
    one<{ n: number }>("SELECT COUNT(*) AS n FROM golide_leads WHERE created_at >= ?1"),
    one<{ n: number }>("SELECT COUNT(*) AS n FROM golide_events WHERE kind = 'outbound' AND created_at >= ?1 AND visitor IN (SELECT visitor FROM golide_events WHERE kind = 'view' AND created_at >= ?1)"),
    one<{ n: number; cents: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(amount_cents),0) AS cents FROM golide_sales WHERE created_at >= ?1"),
    one<{ n: number }>("SELECT COUNT(*) AS n FROM golide_outbox WHERE template LIKE 'outreach-%' AND status = 'sent' AND sent_at >= ?1"),
    one<{ t: string; n: number }>("SELECT block_id AS t, COUNT(*) AS n FROM golide_events WHERE kind = 'outbound' AND created_at >= ?1 AND visitor IN (SELECT visitor FROM golide_events WHERE kind = 'view' AND created_at >= ?1) GROUP BY block_id ORDER BY n DESC LIMIT 1"),
    one<{ p: string; n: number }>("SELECT path AS p, COUNT(*) AS n FROM golide_events WHERE kind = 'view' AND created_at >= ?1 GROUP BY path ORDER BY n DESC LIMIT 1"),
  ]);
  const report = { week_ending: new Date().toISOString().slice(0, 10), visitors: visitors?.n || 0, leads: leads?.n || 0, tool_clicks: clicks?.n || 0,
    sales: sales?.n || 0, revenue_usd: ((sales?.cents || 0) / 100).toFixed(2), outbound_sent: outbound?.n || 0,
    top_tool: topTool?.t || "-", top_page: topPage?.p || "-" };
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS golide_reports (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL, created_at INTEGER NOT NULL)"),
    env.DB.prepare("INSERT INTO golide_reports (body, created_at) VALUES (?1, ?2)").bind(JSON.stringify(report), Date.now()),
    env.DB.prepare("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES (?1, 'weekly-report', ?2, ?3, ?3)")
      .bind(env.OWNER_EMAIL || "esiahkapinga@gmail.com", JSON.stringify(report), Date.now()),
  ]);
  return report;
}
