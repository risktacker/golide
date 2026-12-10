import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { WORKFLOWS, toolById, toolLink, type Tool } from "./data";
import { PROFILES, startingPrice } from "./profiles";
import ToolLogo from "./logo";
import styles from "./ai.module.css";

const priceNum = (s: string) => { const m = s.match(/[\d.]+/); return m ? parseFloat(m[0]) : Infinity; };
const flowsOf = (id: string) => WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === id));

// Side by side: a quick verdict, then the same rows for every tool (owner 2026-12-10, after Futurepedia's compare).
// The verdict only states what the data shows: cheapest start, free plan, most platforms, most workflows.
export default function CompareView({ ids }: { ids: string[] }) {
  const tools = ids.map(toolById).filter((t): t is Tool => !!t && !!PROFILES[t.id]).slice(0, 3);
  if (tools.length < 2) return null;
  const best = (score: (t: Tool) => number, low = false) => {
    const vals = tools.map(score); const target = low ? Math.min(...vals) : Math.max(...vals);
    const win = tools.filter((_, i) => vals[i] === target);
    return win.length === tools.length ? "Tie" : win.map((t) => t.name).join(" and ");
  };
  const paidFrom = (t: Tool) => { const p = PROFILES[t.id]; const x = p.pricing.plans.find(([, pr]) => /\d/.test(pr) && priceNum(pr) > 0); return x ? priceNum(x[1]) : Infinity; };
  const verdict: [string, string][] = [
    ["Cheapest paid plan", best(paidFrom, true)],
    ["Free plan", tools.filter((t) => PROFILES[t.id].pricing.plans.some(([, pr]) => /^\$0$|^Free/i.test(pr))).map((t) => t.name).join(", ") || "None"],
    ["Most platforms", best((t) => PROFILES[t.id].platforms.length)],
    ["In more of our workflows", best((t) => flowsOf(t.id).length)],
  ];
  const rows: [string, (t: Tool) => ReactNode][] = [
    ["What it is", (t) => PROFILES[t.id].tagline],
    ["Category", (t) => t.category],
    ["Pricing model", (t) => PROFILES[t.id].pricing.model],
    ["Starts at", (t) => { const s = startingPrice(PROFILES[t.id]); return s === "$0" ? "Free" : s; }],
    ["Plans", (t) => <ul>{PROFILES[t.id].pricing.plans.map(([n, pr]) => <li key={n}>{n}: {pr}</li>)}</ul>],
    ["Best for", (t) => t.bestFor],
    ["Key features", (t) => <ul>{PROFILES[t.id].features.map(([n]) => <li key={n}>{n}</li>)}</ul>],
    ["Platforms", (t) => PROFILES[t.id].platforms.join(", ")],
    ["Pros", (t) => <ul className={styles.pros}>{PROFILES[t.id].pros.map((x) => <li key={x}>{x}</li>)}</ul>],
    ["Cons", (t) => <ul className={styles.cons}>{PROFILES[t.id].cons.map((x) => <li key={x}>{x}</li>)}</ul>],
    ["Workflows", (t) => { const f = flowsOf(t.id); return f.length ? <ul>{f.slice(0, 5).map((w) => <li key={w.slug}><Link href={`/workflows/${w.slug}`} style={{ color: "var(--gold)" }}>{w.title}</Link></li>)}</ul> : "Not in a workflow yet"; }],
  ];
  return <>
    <div className={styles.verdict}>{verdict.map(([k, v]) => <div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr><th scope="col">Tool</th>{tools.map((t) => <td key={t.id}>
          <div className={styles.colHead}><ToolLogo tool={t} />{t.name}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <Link className={styles.ghost} href={`/ai-tools/${t.id}`}>Details</Link>
            <a className={styles.btn} href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Visit <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div></td>)}</tr></thead>
        <tbody>{rows.map(([label, cell]) => <tr key={label}><th scope="row">{label}</th>{tools.map((t) => <td key={t.id}>{cell(t)}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <div className={styles.section}>
      <h2>Which should you choose?</h2>
      <div className={styles.uses}>{tools.map((t) => <div key={t.id} className={styles.use}><h3>Choose {t.name} if</h3>
        <p>you want {t.bestFor.toLowerCase()}: {PROFILES[t.id].pros[0].toLowerCase()}. Watch out: {PROFILES[t.id].cons[0].toLowerCase()}.</p></div>)}</div>
    </div>
  </>;
}

export { PAIRS, pairSlug } from "./data";
