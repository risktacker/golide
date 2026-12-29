import type { ReactNode } from "react";
import Link from "next/link";
import { Footer, Header } from "../shared";
import s from "./desk.module.css";

// The parts both desk pages are made of.
export const when = (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });
export const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const money = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
export const daysOf = (v?: string) => ([7, 30, 90].includes(Number(v)) ? Number(v) : 30);
/** Every day of the period, the empty ones too: a gap is information. */
export const lastDays = (n: number, now = Date.now()) => Array.from({ length: n }, (_, i) => new Date(now + 2 * 3600000 - (n - 1 - i) * 86400000).toISOString().slice(0, 10));

const TABS = [["/admin/business", "Business"], ["/admin/stats", "Visitors"], ["/admin/partners", "Partners"], ["https://studio.golidee.com/", "Studio"]] as const;
export function Desk({ on, days, children }: { on: "/admin/business" | "/admin/stats"; days?: number; children: ReactNode }) {
  return <main className={`neo-site ${s.page}`}><Header />
    <div className={`shell ${s.wrap}`}>
      <div className={s.top}>
        <nav className={s.tabs} aria-label="Your desk">{TABS.map(([href, name]) => <a key={href} href={href} aria-current={href === on ? "page" : undefined}>{name}</a>)}</nav>
        {days && <nav className={s.range} aria-label="Period">{[7, 30, 90].map((d) => <Link key={d} href={`${on}?days=${d}`} aria-current={d === days ? "true" : undefined}>{d} days</Link>)}</nav>}
      </div>
      {children}
    </div><Footer /></main>;
}
export function Rank({ title, note, rows, empty }: { title: string; note?: string; rows: [ReactNode, number][]; empty: string }) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return <section><div className={s.cardHead}><h2>{title}</h2>{note && rows.length > 0 && <span className={s.note}>{note}</span>}</div>
    {rows.length ? <ol className={s.rank}>{rows.map(([name, n], i) => <li key={i}><span>{name}</span><b>{n.toLocaleString("en-US")}</b><div className={s.bar}><i style={{ width: `${(n / top) * 100}%` }} /></div></li>)}</ol>
      : <p className={s.none}>{empty}</p>}</section>;
}
export function Fold({ title, count, head, rows, empty, open, id }: { title: string; count?: string; head: string[]; rows: ReactNode[][]; empty: string; open?: boolean; id?: string }) {
  return <details className={s.fold} open={open} id={id}><summary>{title}<span>{count ?? rows.length}</span></summary>
    {rows.length ? <div className={s.table}><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div> : <p className={s.none}>{empty}</p>}</details>;
}
