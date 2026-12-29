import Link from "next/link";
import type { getStats } from "../../golide-records";
import DayChart from "../day-chart";
import { Desk, Fold, Rank, dayLabel, lastDays, when } from "../desk";
import s from "../desk.module.css";

type S = Awaited<ReturnType<typeof getStats>>;
// Facebook sends people from 4 addresses, Google from many: one name each.
const SITES: [RegExp, string][] = [[/facebook\.com$/, "Facebook"], [/instagram\.com$/, "Instagram"], [/threads\.(com|net)$/, "Threads"], [/(youtube\.com|youtu\.be)$/, "YouTube"], [/(^|\.)bsky\.app$/, "Bluesky"], [/linkedin\.com|lnkd\.in/, "LinkedIn"],
  [/^accounts\.google\./, ""], [/(^|\.)google\./, "Google search"], [/(^|\.)bing\.com$/, "Bing"], [/^(t\.co|x\.com|twitter\.com)$/, "X"], [/reddit\.com$/, "Reddit"], [/whop\.com$/, "Whop"]];
const site = (host: string) => SITES.find(([re]) => re.test(host))?.[1] ?? host.replace(/^www\./, "");
const country = (code: string) => { try { return /^[A-Z]{2}$/.test(code) ? new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code : "Unknown"; } catch { return code || "Unknown"; } };
function together(rows: [string, number][]): [string, number][] {
  const sum = new Map<string, number>(); rows.forEach(([k, n]) => k && sum.set(k, (sum.get(k) || 0) + n));
  return [...sum].sort((a, b) => b[1] - a[1]);
}

export default function VisitorsView({ s: d, days }: { s: S; days: number }) {
  const v = new Map(d.views.map((x) => [x.day, x])), sum = (list: { n: number }[]) => list.reduce((t, x) => t + x.n, 0);
  const on = (list: { day: string; n: number }[], day: string) => list.filter((x) => x.day === day).reduce((t, x) => t + x.n, 0);
  const signups = d.auth.filter((x) => x.kind === "signup");
  const daily = lastDays(days).map((day) => ({ day, label: dayLabel(day), n: v.get(day)?.u || 0, more: [["Pages opened", v.get(day)?.n || 0], ["New accounts", on(signups, day)], ["3D blocks played", on(d.plays, day)], ["Downloads", on(d.downloads, day)]] as [string, number][] }));
  const visits = daily.reduce((t, x) => t + x.n, 0), from = together(d.referrers.map((r) => [site(r.referrer), r.n])), lands = together(d.countries.map((c) => [country(c.country), c.n]));
  // signing in is not a page people come for
  const pages = d.pages.filter((p) => !/^\/(login|auth|admin)/.test(p.path)).map((p) => [`${/^marketplace\./.test(p.host) ? "marketplace" : ""}${p.path === "/" ? (/^marketplace\./.test(p.host) ? "" : "Front page") : p.path}`, p.u] as [string, number]).sort((a, b) => b[1] - a[1]);
  const steps: [string, number, string][] = [["Visits", visits, "One person counts once a day."], ["Pages opened", sum(d.views), visits ? `${(sum(d.views) / visits).toFixed(1)} a visit.` : ""], ["New accounts", sum(signups), `${d.users.length} in all.`], ["3D blocks played", sum(d.plays), ""], ["Downloads", sum(d.downloads), "The free 3D kit."]];
  return <Desk on="/admin/stats" days={days}>
    <h1>{visits ? `${visits.toLocaleString("en-US")} visits.${from[0] ? ` ${from[0][0]} sends the most.` : ""}` : "No visits yet in this period."}</h1>
    <ol className={s.path}>{steps.map(([name, n, note]) => <li key={name}><span>{name}</span><b>{n.toLocaleString("en-US")}</b><small>{note}</small></li>)}</ol>
    <section className={s.block}><div className={s.cardHead}><h2>Visits a day</h2><span className={s.note}>Lusaka time. Counted without cookies.</span></div><DayChart rows={daily} what="Visits" /></section>
    <div className={s.cols}>
      <Rank title="Where they come from" note="Pages opened from another site" rows={from.slice(0, 8)} empty="Nobody came from another site in this period." />
      <Rank title="Countries" note="Visits" rows={lands.slice(0, 8)} empty="Fills up with the first visits." />
      <Rank title="Pages they read" note="Visits" rows={pages.slice(0, 10)} empty="Fills up with the first visits." />
      <Rank title="3D blocks they play" note="Plays" rows={d.blocksPlayed.slice(0, 10).map((b) => [b.block_id, b.n])} empty="No block played in this period." />
    </div>
    <section className={s.block}>
      <Fold open title="Accounts" head={["Name", "Email", "Joined", "With", "Sign-ins", "Downloads"]} empty="No account yet."
        rows={d.users.map((u) => [<Link key={u.user_id} href={`/admin/stats?user=${encodeURIComponent(u.user_id)}`}>{u.display_name}</Link>, u.email, when(u.first_seen_at), u.signup_method, u.login_count, u.downloads])} />
      <Fold title="Downloads, by the page they came from" head={["Block page", "Downloads"]} empty="Nothing downloaded in this period." rows={d.blocksTaken.map((b) => [b.block_id || "The whole kit", b.n])} />
      <Fold title="Day by day" count={`${days} days`} head={["Day", "Visits", "Pages opened", "New accounts", "Blocks played", "Downloads"]} empty="" rows={[...daily].reverse().map((x) => [x.label, x.n, ...x.more.map(([, n]) => n)])} />
    </section>
  </Desk>;
}
