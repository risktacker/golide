import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "../../golide-auth";
import { getStats, getUserActivity } from "../../golide-records";
import { Desk, Fold, daysOf, when } from "../desk";
import s from "../desk.module.css";
import VisitorsView from "./view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visitors", robots: { index: false, follow: false } };

// Who visits, from where, what they read; every account has a page of its own (?user=).
export default async function StatsPage({ searchParams }: { searchParams: Promise<{ user?: string; days?: string }> }) {
  const params = await searchParams;
  await requireAdmin(`/admin/stats${params.user ? `?user=${encodeURIComponent(params.user)}` : ""}`);
  if (!params.user) { const days = daysOf(params.days); return <VisitorsView s={await getStats(days)} days={days} />; }
  const a = await getUserActivity(params.user), u = a.user;
  return <Desk on="/admin/stats">
    <p className={s.note}><Link href="/admin/stats">All visitors</Link></p>
    <h1>{u?.display_name || "No such account"}</h1>
    {u && <p className={s.lede}>{u.email}. Joined {when(u.first_seen_at)}, {u.login_count} sign-ins, the last one {when(u.last_login_at)}.</p>}
    <section className={s.block}>
      <Fold open title="Downloads" head={["When", "What", "Block", "Page", "Country"]} empty="Nothing downloaded yet." rows={a.downloads.map((d) => [when(d.created_at), d.item, d.block_id || "", d.source || "", d.country || ""])} />
      <Fold open title="Sign-ins" head={["When", "Kind", "With", "Country"]} empty="No sign-in yet." rows={a.logins.map((l) => [when(l.created_at), l.kind, l.method, l.country || ""])} />
    </section>
  </Desk>;
}
