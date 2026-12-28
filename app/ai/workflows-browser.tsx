"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ROLES, WORKFLOWS, minutes, toolById, type Role, type Workflow } from "./data";
import ToolLogo from "./logo";
import { SaveButton, useList } from "./library";
import { Pick } from "./ask";
import f from "./front.module.css";

// The workflows (owner 2026-12-28): a card a job; on its board the real tools stand in order, joined by one line. The gold dot of our
// mark rides the line once when the card comes into view, and again when you point at it.
type Time = "any" | "60" | "90";
const TIMES = [["any", "Any"], ["60", "1 hour or less"], ["90", "90 minutes or less"]] as const;
const WHO = { Creator: "Creators", Founder: "Founders", Marketer: "Marketers", Student: "Students", Freelancer: "Freelancers", Operations: "Operations" } as const;

function Flow({ w }: { w: Workflow }) {
  const el = useRef<HTMLElement>(null);
  const [ride, setRide] = useState(0);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRide((r) => r || 1); seen.disconnect(); } }, { threshold: .55 });
    if (el.current) seen.observe(el.current);
    return () => seen.disconnect();
  }, []);
  return <article ref={el} className={`${f.card} ${f.flow}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") setRide((r) => r + 1); }}>
    <ol key={ride} className={`${f.board} ${w.steps.length > 4 ? f.many : ""} ${ride ? f.ride : ""}`} style={{ "--n": w.steps.length } as React.CSSProperties}>
      <li className={f.track} aria-hidden="true"><i /><u /></li>
      {w.steps.map((s) => { const t = toolById(s.tool); return <li key={s.title} className={f.node} title={s.title}>{t && <ToolLogo tool={t} size="row" />}<small>{t?.name.replace(/ \(.*/, "")}</small></li>; })}
    </ol>
    <div className={f.about}><h2><Link href={`/workflows/${w.slug}`}>{w.title}</Link></h2><p>{w.outcome}</p>
      <p className={f.meta}><span>{minutes(w.minutes)}</span><span>{w.steps.length} steps</span><span>{w.level}</span><span className={f.acts}><SaveButton id={w.slug} kind="flow" bare /></span></p></div>
  </article>;
}

export default function WorkflowsBrowser() {
  const [role, setRole] = useState<Role | "All" | "Saved">("All");
  const [time, setTime] = useState<Time>("any");
  const [saved] = useList("golide-saved-flows");
  const shown = WORKFLOWS.filter((w) => (role === "All" || (role === "Saved" ? saved.includes(w.slug) : w.role === role)) && (time === "any" || w.minutes <= Number(time)));
  return <>
    <div className={f.bar}><Pick label="For" value={role} onChange={setRole} options={[["All", "Everyone"], ...ROLES.map((r) => [r, WHO[r]] as const), ["Saved", "My saved list"]]} /><Pick label="Time" value={time} onChange={setTime} options={TIMES} /></div>
    <p className={f.sr} aria-live="polite">{shown.length} workflow{shown.length === 1 ? "" : "s"}</p>
    <div className={f.two}>{shown.map((w) => <Flow key={w.slug} w={w} />)}</div>
    {!shown.length && <p className={f.none}>{role === "Saved" ? "Nothing saved yet. Tap the bookmark on a workflow to keep it here." : "No workflow fits that yet. Change a filter."}</p>}
  </>;
}
