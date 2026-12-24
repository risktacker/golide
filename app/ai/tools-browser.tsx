"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Flame, Gift, Search, SortAsc, Workflow as Flow } from "lucide-react";
import { CATEGORIES, TOOLS, WORKFLOWS, partnersFirst, toolLink, type Category } from "./data";
import { PROFILES, startingPrice } from "./profiles";
import ToolLogo from "./logo";
import { CompareButton, CompareTray, SaveButton, useList } from "./library";
import styles from "./ai.module.css";

// The directory (owner 2026-12-10, after Futurepedia's): sort tabs, task chips, search, and cards with the real logo,
// pricing, a short line and two actions. Every control does something: save, compare, details, visit.
type Sort = "workflows" | "free" | "az" | "saved";
const SORTS: { key: Sort; label: string; icon: typeof Flame }[] = [
  { key: "workflows", label: "Most used", icon: Flame }, { key: "free", label: "Free plan", icon: Gift },
  { key: "az", label: "A to Z", icon: SortAsc }, { key: "saved", label: "Saved", icon: Bookmark }];
const usedIn = (id: string) => WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === id)).length;

export default function ToolsBrowser({ partners = [] }: { partners?: string[] }) {
  const [cat, setCat] = useState<Category | "All">("All");
  const [sort, setSort] = useState<Sort>("workflows");
  const [q, setQ] = useState("");
  const [saved] = useList("golide-saved-tools");
  useEffect(() => {      // the home page search arrives as ?q=
    const from = new URLSearchParams(window.location.search).get("q");
    if (!from) return;
    const frame = requestAnimationFrame(() => setQ(from));
    return () => cancelAnimationFrame(frame);
  }, []);
  const shown = useMemo(() => {
    const list = TOOLS.filter((t) => (cat === "All" || t.category === cat)
      && (sort !== "free" || t.free) && (sort !== "saved" || saved.includes(t.id))
      && (!q || `${t.name} ${t.does} ${t.bestFor} ${t.category} ${PROFILES[t.id]?.tagline || ""}`.toLowerCase().includes(q.toLowerCase())));
    // partners lead "Most used" and "Free plan" (labelled); A to Z and Saved keep their plain order
    if (sort === "az") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    const used = [...list].sort((a, b) => usedIn(b.id) - usedIn(a.id));
    return sort === "saved" ? used : partnersFirst(used, partners);
  }, [cat, sort, q, saved, partners]);
  return <>
    <div className={styles.bar}>
      <label className={styles.search}><Search size={18} aria-hidden="true" />
        <input type="search" placeholder="Search AI tools or tasks" aria-label="Search tools" value={q} onChange={(e) => setQ(e.target.value)} /></label>
    </div>
    <div className={styles.tabs} role="tablist" aria-label="Sort tools">
      {SORTS.map(({ key, label, icon: Icon }) => <button key={key} type="button" role="tab" aria-selected={sort === key}
        className={sort === key ? styles.on : undefined} onClick={() => setSort(key)}><Icon size={15} aria-hidden="true" />{label}
        {key === "saved" && saved.length > 0 && <small>{saved.length}</small>}</button>)}
    </div>
    <div className={styles.bar}>
      {(["All", ...CATEGORIES] as const).map((c) => <button key={c} type="button" className={`${styles.chip} ${cat === c ? styles.on : ""}`}
        aria-pressed={cat === c} onClick={() => setCat(c)}>{c === "All" ? "All tools" : c}</button>)}
    </div>
    <p className={styles.count}>Showing {shown.length} tool{shown.length === 1 ? "" : "s"}</p>
    <div className={styles.grid}>
      {shown.map((t) => {
        const p = PROFILES[t.id];
        const n = usedIn(t.id);
        const from = startingPrice(p);
        return <article data-glow key={t.id} className={styles.card} id={t.id}>
          <div className={styles.cardIcons}><CompareButton id={t.id} /><SaveButton id={t.id} /></div>
          <div className={styles.cardTop}>
            <ToolLogo tool={t} />
            <div>
              <h2><Link href={`/ai-tools/${t.id}`}>{t.name}</Link></h2>
              <div className={styles.pills}>
                {partners.includes(t.id) && <span className={`${styles.pill} ${styles.gold}`}>Partner</span>}
                <span className={styles.pill}>{p?.pricing.model || (t.free ? "Freemium" : "Paid")}</span>
                {from && from !== "$0" && <span className={`${styles.pill} ${styles.gold}`}>{/^\$|€/.test(from) ? `from ${from}` : from}</span>}
              </div>
            </div>
          </div>
          <p className={styles.desc}>{p?.tagline || t.does}</p>
          <div className={styles.pills}>
            <span className={styles.pill}>{t.category}</span>
            {n > 0 && <span className={`${styles.pill} ${styles.blue}`}><Flow size={12} aria-hidden="true" />In {n} workflow{n === 1 ? "" : "s"}</span>}
          </div>
          <div className={styles.actions}>
            <Link className={styles.ghost} href={`/ai-tools/${t.id}`}>View details</Link>
            <a className={styles.btn} href={toolLink(t, "ai-tools")} target="_blank" rel="sponsored nofollow noopener">Visit <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </article>;
      })}
      {!shown.length && <p className={styles.empty}>{sort === "saved" ? "Nothing saved yet. Tap the bookmark on any tool to keep it here." : "No tool matches that yet."}</p>}
    </div>
    <CompareTray />
  </>;
}
