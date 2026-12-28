"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ROLES, WORKFLOWS, minutes, toolById, type Role, type Workflow } from "./data";
import ToolLogo from "./logo";
import { SaveButton, useList } from "./library";
import { Word } from "./ask";
import f from "./front.module.css";

// The workflows (owner 2026-12-28): each job is drawn as the line it is, one stop a step with the real tool on it. The gold dot of
// our mark rides the line once when the row comes into view, and again when you point at it.
type Time = "any" | "60" | "90";
const TIMES = [["any", "any time"], ["60", "an hour or less"], ["90", "90 minutes or less"]] as const;
const WHO = { Creator: "creators", Founder: "founders", Marketer: "marketers", Student: "students", Freelancer: "freelancers", Operations: "operations" } as const;

function Flow({ w }: { w: Workflow }) {
  const el = useRef<HTMLElement>(null);
  const [ride, setRide] = useState(0);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRide((r) => r || 1); seen.disconnect(); } }, { threshold: .55 });
    if (el.current) seen.observe(el.current);
    return () => seen.disconnect();
  }, []);
  return <article ref={el} className={f.flow} onPointerEnter={(e) => { if (e.pointerType === "mouse") setRide((r) => r + 1); }}>
    <div className={f.flowHead}><h2><Link href={`/workflows/${w.slug}`}>{w.title}</Link></h2><p className={f.time}>{minutes(w.minutes)}</p>
      <p>{w.outcome}</p><p className={f.level}><span>{w.level}</span><span className={f.acts}><SaveButton id={w.slug} kind="flow" bare /></span></p></div>
    <ol key={ride} className={`${f.line} ${ride ? f.ride : ""}`} style={{ "--n": w.steps.length } as React.CSSProperties}>
      <li className={f.track} aria-hidden="true" /><li className={f.gone} aria-hidden="true" /><li className={f.runner} aria-hidden="true" />
      {w.steps.map((s) => { const t = toolById(s.tool); return <li key={s.title} className={f.stop}>{t && <span className={f.mark}><ToolLogo tool={t} size="row" /></span>}<b>{s.title}</b><small>{t?.name}</small></li>; })}
    </ol>
  </article>;
}

export default function WorkflowsBrowser() {
  const [role, setRole] = useState<Role | "All" | "Saved">("All");
  const [time, setTime] = useState<Time>("any");
  const [saved] = useList("golide-saved-flows");
  const shown = WORKFLOWS.filter((w) => (role === "All" || (role === "Saved" ? saved.includes(w.slug) : w.role === role)) && (time === "any" || w.minutes <= Number(time)));
  return <>
    <div className={f.ask}>Workflows for <Word label="Who it is for" value={role} onChange={setRole} options={[["All", "everyone"], ...ROLES.map((r) => [r, WHO[r]] as const), ["Saved", "my saved list"]]} /> in <Word label="How long it takes" value={time} onChange={setTime} options={TIMES} /></div>
    <div className={f.under}><p aria-live="polite">{shown.length} workflow{shown.length === 1 ? "" : "s"}</p></div>
    {shown.map((w) => <Flow key={w.slug} w={w} />)}
    {!shown.length && <p className={f.none}>{role === "Saved" ? "Nothing saved yet. Tap the bookmark on a workflow to keep it here." : "No workflow fits that yet. Change a word in the sentence."}</p>}
  </>;
}
