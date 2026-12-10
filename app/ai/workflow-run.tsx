"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Lightbulb, Sparkles } from "lucide-react";
import { toolById, toolLink, type Workflow } from "./data";
import ToolLogo from "./logo";
import styles from "./ai.module.css";

function CopyText({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className={styles.copy} onClick={async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* blocked */ }
  }}>{done ? <><Check size={14} aria-hidden="true" />Copied</> : <><Copy size={14} aria-hidden="true" />Copy</>}</button>;
}

// Run a workflow: tick each step as you finish it (kept in this browser), with its tip and a prompt to copy.
export default function WorkflowRun({ w }: { w: Workflow }) {
  const key = `golide-run-${w.slug}`;
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    let saved: number[] = [];
    try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch { /* ignore */ }
    const frame = requestAnimationFrame(() => setDone(Array.isArray(saved) ? saved : []));
    return () => cancelAnimationFrame(frame);
  }, [key]);
  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i];
    setDone(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const pct = Math.round((done.length / w.steps.length) * 100);
  return <>
    <p className={styles.count}>{done.length} of {w.steps.length} steps done{done.length === w.steps.length ? ". Workflow complete." : ""}</p>
    <div className={styles.progress} aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
    <ol className={styles.flow}>
      {w.steps.map((s, i) => { const t = toolById(s.tool); const on = done.includes(i);
        return <li key={s.title} className={`${styles.step} ${on ? styles.done : ""}`}>
          <div className={styles.stepHead}>
            <input className={styles.check} type="checkbox" checked={on} onChange={() => toggle(i)} aria-label={`Mark step ${i + 1} done`} />
            <span className={styles.num}>{i + 1}</span>
            {t && <ToolLogo tool={t} size="small" />}
            <h2>{s.title}</h2>
          </div>
          {s.tip && <p className={styles.tip}><Lightbulb size={16} aria-hidden="true" />{s.tip}</p>}
          <p className={styles.how}>{s.how}</p>
          {s.prompt && <details className={styles.prompt} open={i === w.steps.findIndex((x) => x.prompt)}>
            <summary><Sparkles size={16} aria-hidden="true" />AI prompt{t ? `: use with ${t.name}` : ""}</summary>
            <div className={styles.promptBody}>
              <div className={styles.promptTop}><span>Starter template, fill in the [BRACKETS]</span><CopyText text={s.prompt} /></div>
              <pre>{s.prompt}</pre>
            </div>
          </details>}
          {t && <a className={styles.use2} href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Open {t.name} <ArrowUpRight size={14} aria-hidden="true" /></a>}
        </li>; })}
    </ol>
  </>;
}
