"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { CATEGORIES, TOOLS, WORKFLOWS, partnersFirst, toolLink, type Category } from "./data";
import { PROFILES, startingPrice } from "./profiles";
import { HUBS, inHub } from "../best/hubs";
import ToolLogo from "./logo";
import { CompareButton, CompareTray, SaveButton, useList } from "./library";
import { Pick } from "./ask";
import f from "./front.module.css";

// The tools (owner 2026-12-28: simple, elegant, cards): a card a job, its tools in it, most used first. Save, compare and the
// tool's own site are on every row.
type Cost = "any" | "free" | "saved";
const COSTS = [["any", "Any"], ["free", "Has a free plan"], ["saved", "My saved tools"]] as const;
const usedIn = (id: string) => WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === id)).length;

export default function ToolsBrowser({ partners = [] }: { partners?: string[] }) {
  const [cat, setCat] = useState<Category | "All">("All");
  const [cost, setCost] = useState<Cost>("any");
  const [q, setQ] = useState("");
  const [saved] = useList("golide-saved-tools");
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
  return <>
    <div className={f.bar}><Pick label="Job" value={cat} onChange={setCat} options={[["All", "All jobs"], ...CATEGORIES.map((c) => [c, c] as const)]} /><Pick label="Price" value={cost} onChange={setCost} options={COSTS} />
      <label className={f.find}><Search size={17} aria-hidden="true" /><input type="search" placeholder="Search a name or a task" aria-label="Search tools" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
    <p className={f.sr} aria-live="polite">{n} tool{n === 1 ? "" : "s"}</p>
    <div className={groups.length > 1 ? f.jobs : f.one}>{groups.map(({ c, tools }) => { const hub = HUBS.find((h) => inHub(c, h)); return <section key={c} className={`${f.card} ${f.job}`}>
      <h2>{hub ? <Link href={`/best/${hub.slug}`} title={hub.title}>{c}</Link> : c}</h2>
      <ul>{tools.map((t) => { const from = startingPrice(PROFILES[t.id]), priced = /\d/.test(from) && from !== "$0"; return <li key={t.id} id={t.id} className={f.tool}>
        <ToolLogo tool={t} size="row" />
        <div><h3><Link href={`/ai-tools/${t.id}`}>{t.name.replace(/ \(.*/, "")}<span>{/ \(.*/.exec(t.name)?.[0]}</span></Link>{t.ours ? <em>Made by us</em> : partners.includes(t.id) && <em>Partner</em>}</h3><p>{t.bestFor}</p></div>
        <p className={f.cost}>{priced ? from : "Free"}{t.free && priced && <small>or free</small>}</p>
        <div className={f.acts}><CompareButton id={t.id} bare /><SaveButton id={t.id} bare /><a href={toolLink(t, "ai-tools")} target="_blank" rel="sponsored nofollow noopener" aria-label={`Open ${t.name}`} title={`Open ${t.name}`}><ArrowUpRight size={17} aria-hidden="true" /></a></div>
      </li>; })}</ul></section>; })}</div>
    {!n && <p className={f.none}>{cost === "saved" ? "Nothing saved here yet. Tap the bookmark on a tool to keep it." : "No tool fits that. Change a filter or clear the search."}</p>}
    <CompareTray />
  </>;
}
