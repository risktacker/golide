"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CATEGORIES, TOOLS, WORKFLOWS, toolLink, type Category } from "./data";
import styles from "./ai.module.css";
import Link from "next/link";

// The tools directory: filter by what you want to do, or search by name or task.
export default function ToolsBrowser() {
  const [cat, setCat] = useState<Category | "All">("All");
  const [q, setQ] = useState("");
  const shown = useMemo(() => TOOLS.filter((t) => (cat === "All" || t.category === cat)
    && (!q || `${t.name} ${t.does} ${t.bestFor} ${t.category}`.toLowerCase().includes(q.toLowerCase()))), [cat, q]);
  return <>
    <div className={styles.bar}>
      <span className={styles.label}>Filter by task</span>
      {(["All", ...CATEGORIES] as const).map((c) => <button key={c} type="button" className={`${styles.chip} ${cat === c ? styles.on : ""}`}
        aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      <input className={styles.search} type="search" placeholder="Search tools or tasks" aria-label="Search tools" value={q} onChange={(e) => setQ(e.target.value)} />
    </div>
    <div className={styles.grid}>
      {shown.map((t) => {
        const used = WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === t.id));
        return <article key={t.id} className={styles.card} id={t.id}>
          <div className={styles.top}>
            <span className={styles.icon}><Sparkles size={20} aria-hidden="true" /></span>
            <span className={styles.tag}>{t.category}</span>
            {t.free && <span className={styles.free}>Free plan</span>}
          </div>
          <h2><Link href={`/ai-tools/${t.id}`}>{t.name}</Link></h2>
          <p>{t.does}</p>
          <div className={styles.meta}><span>Best for: {t.bestFor}</span></div>
          {used.length > 0 && <p>Used in {used.slice(0, 2).map((w, i) => <span key={w.slug}>{i ? ", " : ""}<Link href={`/workflows/${w.slug}`}>{w.title}</Link></span>)}{used.length > 2 ? ` and ${used.length - 2} more` : ""}.</p>}
          <div className={styles.actions}>
            <Link className={styles.ghost} href={`/ai-tools/${t.id}`}>Details</Link>
            <a className={styles.btn} href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Visit {t.name} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </article>;
      })}
      {!shown.length && <p className={styles.empty}>No tool matches that yet.</p>}
    </div>
  </>;
}
