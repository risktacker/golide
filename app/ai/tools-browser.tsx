"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { CATEGORIES, TOOLS, WORKFLOWS, partnersFirst, toolLink, type Category } from "./data";
import { PROFILES, startingPrice } from "./profiles";
import { HUBS, inHub } from "../best/hubs";
import ToolLogo from "./logo";
import { CompareButton, CompareTray, SaveButton, useList } from "./library";
import { Word } from "./ask";
import f from "./front.module.css";

// The tools (owner 2026-12-28): one sentence asks what you want to do and what it may cost; under it every tool stands in one
// aligned list, by job, most used first. Save, compare and the tool's own site are on every row.
const JOBS: Record<Category, string> = { "Chat & research": "find answers", Writing: "write", "Images & design": "design", Video: "make videos", "Voice & audio": "work with sound",
  "Building & code": "build an app", Automation: "automate work", Productivity: "stay organised", Presentations: "present" };
type Cost = "any" | "free" | "saved";
const COSTS = [["any", "at any price"], ["free", "for free"], ["saved", "with my saved tools"]] as const;
const usedIn = (id: string) => WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === id)).length;

export default function ToolsBrowser({ partners = [] }: { partners?: string[] }) {
  const [cat, setCat] = useState<Category | "All">("All");
  const [cost, setCost] = useState<Cost>("any");
  const [q, setQ] = useState("");
  const [saved] = useList("golide-saved-tools");
  const dot = useRef<HTMLSpanElement>(null);
  useEffect(() => {      // the home page search arrives as ?q=
    const from = new URLSearchParams(window.location.search).get("q");
    if (!from) return;
    const frame = requestAnimationFrame(() => setQ(from));
    return () => cancelAnimationFrame(frame);
  }, []);
  const groups = useMemo(() => {
    const fits = TOOLS.filter((t) => (cat === "All" || t.category === cat) && (cost !== "free" || t.free) && (cost !== "saved" || saved.includes(t.id))
      && (!q || `${t.name} ${t.does} ${t.bestFor} ${t.category} ${PROFILES[t.id]?.tagline || ""}`.toLowerCase().includes(q.toLowerCase())));
    const ranked = partnersFirst([...fits].sort((a, b) => usedIn(b.id) - usedIn(a.id)), partners);
    return CATEGORIES.map((c) => ({ c, tools: ranked.filter((t) => t.category === c) })).filter((g) => g.tools.length);
  }, [cat, cost, q, saved, partners]);
  const n = groups.reduce((sum, g) => sum + g.tools.length, 0);
  const look = (row: HTMLElement | null) => {
    const d = dot.current; if (!d) return;
    if (!row) { d.style.opacity = "0"; return; }
    const y = row.getBoundingClientRect().top - d.parentElement!.getBoundingClientRect().top + row.offsetHeight / 2;
    d.style.transform = `translateY(${y}px)`; d.style.opacity = "1";
  };
  const rowOf = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>("li");
  return <>
    <div className={f.ask}>I want to <Word label="What you want to do" value={cat} onChange={setCat} options={[["All", "do anything"], ...CATEGORIES.map((c) => [c, JOBS[c]] as const)]} /> <Word label="What it may cost" value={cost} onChange={setCost} options={COSTS} /></div>
    <div className={f.under}><p aria-live="polite">{n} tool{n === 1 ? "" : "s"}</p>
      <label className={f.find}><Search size={18} aria-hidden="true" /><input type="search" placeholder="Or type a name or a task" aria-label="Search tools" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
    <div className={f.stage} onPointerOver={(e) => { const r = rowOf(e.target); if (r) look(r); }} onPointerLeave={() => look(null)} onFocus={(e) => look(rowOf(e.target))} onBlur={() => look(null)}>
      <span ref={dot} className={f.dot} aria-hidden="true" />
      {groups.map(({ c, tools }) => { const hub = HUBS.find((h) => inHub(c, h)); return <section key={c} className={f.job}>
        <div className={f.jobName}><h2>{hub ? <Link href={`/best/${hub.slug}`} title={hub.title}>{c}</Link> : c}<small>{tools.length} tool{tools.length === 1 ? "" : "s"}</small></h2></div>
        <ul className={f.list}>{tools.map((t) => { const from = startingPrice(PROFILES[t.id]), priced = /\d/.test(from) && from !== "$0"; return <li key={t.id} id={t.id} className={f.tool}>
          <ToolLogo tool={t} size="row" />
          <h3><Link href={`/ai-tools/${t.id}`}>{t.name}</Link>{partners.includes(t.id) && <em>Partner</em>}</h3>
          <p className={f.for}>{t.bestFor}</p>
          <p className={f.cost}>{priced ? from : "Free"}{t.free && priced && <small>or free</small>}</p>
          <div className={f.acts}><CompareButton id={t.id} bare /><SaveButton id={t.id} bare /><a href={toolLink(t, "ai-tools")} target="_blank" rel="sponsored nofollow noopener" aria-label={`Open ${t.name}`} title={`Open ${t.name}`}><ArrowUpRight size={18} aria-hidden="true" /></a></div>
        </li>; })}</ul></section>; })}
      {!n && <p className={f.none}>{cost === "saved" ? "Nothing saved here yet. Tap the bookmark on a tool to keep it." : "No tool fits that. Change a word in the sentence or clear the search."}</p>}
    </div>
    <CompareTray />
  </>;
}
