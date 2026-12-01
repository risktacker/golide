import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../../shared";
import { requireAdmin } from "../../golide-auth";
import { getStats, getUserActivity } from "../../golide-records";
import styles from "./stats.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Stats  -  GOLIDE", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ user?: string; days?: string }> };
const when = (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });
const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Owner-only numbers (handover step 2): visits, unique visitors, block plays, sign-ups, logins and downloads by day;
// top pages, where visitors came from, countries, blocks; every account with a page of its own (?user=).
export default async function StatsPage({ searchParams }: Props) {
  const params = await searchParams;
  await requireAdmin(`/admin/stats${params.user ? `?user=${encodeURIComponent(params.user)}` : ""}`);

  if (params.user) {
    const a = await getUserActivity(params.user);
    return <main className={`neo-site ${styles.page}`}><Header/>
      <section className="shell" style={{ paddingBlock: "48px 100px" }}>
        <Link className={styles.back} href="/admin/stats">All stats</Link>
        <h1>{a.user?.display_name || "Unknown account"}</h1>
        <p className={styles.muted}>{a.user ? `${a.user.email} · joined ${when(a.user.first_seen_at)} · ${a.user.login_count} sign-ins · last ${when(a.user.last_login_at)}` : "No record for this account."}</p>
        <h2>Downloads ({a.downloads.length})</h2>
        <Table head={["When", "Item", "From block", "Page", "Country"]} rows={a.downloads.map((d) => [when(d.created_at), d.item, d.block_id || "-", d.source || "-", d.country || "-"])}/>
        <h2>Sign-ins ({a.logins.length})</h2>
        <Table head={["When", "Kind", "Method", "Country"]} rows={a.logins.map((l) => [when(l.created_at), l.kind, l.method, l.country || "-"])}/>
      </section><Footer/></main>;
  }

  const days = Math.min(90, Math.max(1, Number(params.days) || 30));
  const s = await getStats(days);
  const byDay = new Map<string, { views: number; visitors: number; plays: number; signups: number; logins: number; downloads: number }>();
  const row = (d: string) => { if (!byDay.has(d)) byDay.set(d, { views: 0, visitors: 0, plays: 0, signups: 0, logins: 0, downloads: 0 }); return byDay.get(d)!; };
  s.views.forEach((v) => { row(v.day).views = v.n; row(v.day).visitors = v.u; });
  s.plays.forEach((v) => { row(v.day).plays = v.n; });
  s.downloads.forEach((v) => { row(v.day).downloads = v.n; });
  s.auth.forEach((v) => { if (v.kind === "signup") row(v.day).signups = v.n; else row(v.day).logins += v.n; });
  const daysSorted = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  const total = daysSorted.reduce((t, [, r]) => ({ visitors: t.visitors + r.visitors, views: t.views + r.views, plays: t.plays + r.plays, signups: t.signups + r.signups, downloads: t.downloads + r.downloads }), { visitors: 0, views: 0, plays: 0, signups: 0, downloads: 0 });

  return <main className={`neo-site ${styles.page}`}><Header/>
    <section className="shell" style={{ paddingBlock: "48px 100px" }}>
      <h1>Stats</h1>
      <p className={styles.muted}>Last {days} days, Lusaka time. Visitors are counted per day without cookies. <Link href="/admin/stats?days=7">7 days</Link> · <Link href="/admin/stats?days=30">30</Link> · <Link href="/admin/stats?days=90">90</Link></p>
      <div className={styles.totals}>
        <div><b>{total.visitors}</b><span>visitor-days</span></div>
        <div><b>{total.views}</b><span>page views</span></div>
        <div><b>{total.plays}</b><span>block plays</span></div>
        <div><b>{total.signups}</b><span>sign-ups</span></div>
        <div><b>{total.downloads}</b><span>downloads</span></div>
      </div>
      <h2>By day</h2>
      <Table head={["Day", "Visitors", "Views", "Block plays", "Sign-ups", "Logins", "Downloads"]}
        rows={daysSorted.map(([d, r]) => [dayLabel(d), r.visitors, r.views, r.plays, r.signups, r.logins, r.downloads])}/>
      <div className={styles.cols}>
        <div><h2>Top pages</h2><Table head={["Page", "Views", "Visitors"]} rows={s.pages.map((p) => [`${p.host.replace("www.", "")}${p.path}`, p.n, p.u])}/></div>
        <div><h2>Came from</h2><Table head={["Site", "Views"]} rows={s.referrers.map((r) => [r.referrer, r.n])}/></div>
        <div><h2>Countries</h2><Table head={["Country", "Visitors"]} rows={s.countries.map((c) => [c.country || "?", c.n])}/></div>
        <div><h2>Blocks played</h2><Table head={["Block", "Plays"]} rows={s.blocksPlayed.map((b) => [b.block_id, b.n])}/></div>
        <div><h2>Downloaded from</h2><Table head={["Block page", "Downloads"]} rows={s.blocksTaken.map((b) => [b.block_id || "kit (no block)", b.n])}/></div>
      </div>
      <h2>Accounts ({s.users.length})</h2>
      <Table head={["Name", "Email", "Joined", "Via", "Sign-ins", "Downloads"]}
        rows={s.users.map((u) => [<Link key={u.user_id} href={`/admin/stats?user=${encodeURIComponent(u.user_id)}`}>{u.display_name}</Link>, u.email, when(u.first_seen_at), u.signup_method, u.login_count, u.downloads])}/>
    </section><Footer/></main>;
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  if (!rows.length) return <p className={styles.muted}>Nothing yet.</p>;
  return <div className={styles.tableWrap}><table className={styles.table}>
    <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}
