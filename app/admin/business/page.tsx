import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer, Header } from "../../shared";
import { requireAdmin } from "../../golide-auth";
import { getBusiness } from "../../golide-growth";
import styles from "../stats/stats.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Business  -  GOLIDE", robots: { index: false, follow: false } };

const when = (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });
const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// The owner's cockpit (operating plan, step 6): visitors -> leads -> tool clicks -> sales, by day and by source.
export default async function BusinessPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin("/admin/business");
  const days = Math.min(90, Math.max(1, Number((await searchParams).days) || 30));
  const b = await getBusiness(days);

  const byDay = new Map<string, { visitors: number; leads: number; clicks: number }>();
  const row = (d: string) => { if (!byDay.has(d)) byDay.set(d, { visitors: 0, leads: 0, clicks: 0 }); return byDay.get(d)!; };
  b.visitors.forEach((v) => { row(v.day).visitors = v.u; });
  b.leadsByDay.forEach((v) => { row(v.day).leads = v.n; });
  b.clicksByDay.forEach((v) => { row(v.day).clicks = v.n; });
  const daysSorted = [...byDay.entries()].sort((x, y) => y[0].localeCompare(x[0]));
  const sum = daysSorted.reduce((t, [, r]) => ({ visitors: t.visitors + r.visitors, leads: t.leads + r.leads, clicks: t.clicks + r.clicks }), { visitors: 0, leads: 0, clicks: 0 });
  const revenue = b.sales.reduce((t, s) => t + (s.cents || 0), 0);
  const rate = (a: number, z: number) => (z ? `${((a / z) * 100).toFixed(1)}%` : "-");
  const queued = b.outbox.find((o) => o.status === "queued")?.n || 0;

  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "48px 100px" }}>
      <h1>Business</h1>
      <p style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "0 0 18px" }}><a href="/admin/partners">Partner Engine</a><a href="https://studio.golidee.com/">Studio</a><a href="/admin/stats">Stats</a></p>
      <p className={styles.muted}>Last {days} days, Lusaka time. <Link href="/admin/business?days=7">7 days</Link> · <Link href="/admin/business?days=30">30</Link> · <Link href="/admin/business?days=90">90</Link> · <Link href="/admin/stats">Traffic stats</Link></p>
      <div className={styles.totals}>
        <div><b>{sum.visitors}</b><span>visitor-days</span></div>
        <div><b>{sum.leads}</b><span>new leads ({rate(sum.leads, sum.visitors)})</span></div>
        <div><b>{sum.clicks}</b><span>tool clicks</span></div>
        <div><b>{money(revenue)}</b><span>revenue</span></div>
        <div><b>{b.orders.filter((o) => o.status === "paid").length}</b><span>paid orders</span></div>
        <div><b>{queued}</b><span>emails queued</span></div>
      </div>
      <h2>By day</h2>
      <Table head={["Day", "Visitors", "Leads", "Tool clicks"]} rows={daysSorted.map(([d, r]) => [dayLabel(d), r.visitors, r.leads, r.clicks])} />
      <div className={styles.cols}>
        <div><h2>Clicks by tool</h2><Table head={["Tool", "Clicks", "People"]} rows={b.clicksByTool.map((c) => [c.tool, c.n, c.u])} /></div>
        <div><h2>Clicks from page</h2><Table head={["Page", "Clicks"]} rows={b.clickPages.map((c) => [c.path || "-", c.n])} /></div>
        <div><h2>Leads from page</h2><Table head={["Page", "Leads"]} rows={b.leadsBySource.map((s) => [s.source || "-", s.n])} /></div>
        <div><h2>Sales by lane</h2><Table head={["Lane", "Sales", "Revenue"]} rows={b.sales.map((s) => [s.lane, s.n, money(s.cents || 0)])} /></div>
        <div><h2>Email outbox</h2><Table head={["Status", "Emails"]} rows={b.outbox.map((o) => [o.status, o.n])} /></div>
        <div><h2>Affiliate links</h2><Table head={["Tool", "Network", "Status", "Commission"]} rows={b.affiliates.map((a) => [a.tool_id, a.network || "-", a.status, a.commission || "-"])} /></div>
      </div>
      <h2 id="orders">Orders ({b.orders.length})</h2>
      <p className={styles.muted}>Paid = money received and access unlocked. Pending = checkout opened but not paid (normal; many never pay). Services and listings: reply to the buyer within 24 hours.</p>
      <Table head={["When", "Order", "Item", "Buyer", "Amount", "Status", "Paid"]}
        rows={b.orders.map((o) => [when(o.created_at), o.id, o.offer_id, o.email, `${money(o.amount_cents)}${o.interval === "month" ? "/mo" : ""}`,
          o.status === "paid" ? <b key="p">PAID</b>
            : o.status === "momo_submitted" || o.status === "awaiting_momo" ? <form key="m" method="post" action="/api/admin/orders"><input type="hidden" name="order" value={o.id} />
                <span>{o.status === "momo_submitted" ? "Mobile money sent: " : "Mobile money, not sent yet: "}{o.note.replace(/^momo: /, "")} </span><button type="submit">Confirm paid</button></form>
            : o.note && !o.note.startsWith("ok:") ? "failed to start" : "pending", o.paid_at ? when(o.paid_at) : "-"])} />
      <h2>Premium requests ({b.requests.length})</h2>
      <Table head={["When", "Member", "Workflow", "What they need", "Status"]}
        rows={b.requests.map((r) => [when(r.created_at), r.email, r.workflow || "custom", r.details, r.status])} />
      <h2>Leads ({b.leads.length})</h2>
      <Table head={["Email", "Name", "Role", "First page", "Last page", "Tool", "Score", "Status", "Country", "Updated"]}
        rows={b.leads.map((l) => [l.email, l.name || "-", l.role || "-", l.first_source || "-", l.last_source || "-", l.tool || "-", l.score, l.status, l.country || "-", when(l.updated_at)])} />
    </section><Footer /></main>;
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  if (!rows.length) return <p className={styles.muted}>Nothing yet.</p>;
  return <div className={styles.tableWrap}><table className={styles.table}>
    <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}
