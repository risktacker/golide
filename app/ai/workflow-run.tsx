"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { FREE_FLOW, toolById, toolLink, type Step, type Workflow } from "./data";
import ToolLogo from "./logo";
import r from "./run.module.css";
import g from "../gate.module.css";

const short = (n = "") => n.replace(/ \(.*/, "");

function CopyText({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* blocked */ }
  }}>{done ? <><Check size={15} aria-hidden="true" />Copied</> : <><Copy size={15} aria-hidden="true" />Copy</>}</button>;
}

/** The words they put their own in stand out. */
const filled = (t: string) => t.split(/(\[[^\]]+\])/).map((x, i) => (x.startsWith("[") ? <mark key={i}>{x}</mark> : x));

// Run a workflow: mark each step as you finish it (kept in this browser). `asks` = the steps that have a prompt, also when the prompt itself
// was left out on the server because it is Pro: only those say so.
export default function WorkflowRun({ w, asks, signedIn = false, gate }: { w: Workflow; asks: number[]; signedIn?: boolean; gate?: ReactNode }) {
  const key = `golide-run-${w.slug}`, all = w.steps.length;
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    const load = () => { let saved: number[] = []; try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch { /* ignore */ } setDone(Array.isArray(saved) ? saved.filter((x) => x < all) : []); };
    const frame = requestAnimationFrame(load);
    window.addEventListener("golide-library", load);      // the account's own progress arrives (library-sync.tsx)
    return () => { cancelAnimationFrame(frame); window.removeEventListener("golide-library", load); };
  }, [key, all]);
  const keep = (next: number[]) => { setDone(next); try { localStorage.setItem(key, JSON.stringify(next)); window.dispatchEvent(new Event("golide-library")); } catch { /* ignore */ } };
  const first = w.steps.findIndex((_, i) => !done.includes(i)), at = (first < 0 ? all - 1 : first) / (all - 1);
  const unlock = signedIn ? "/checkout/pro" : `/login?returnTo=${encodeURIComponent("/checkout/pro")}`;
  const side = (s: Step, i: number) => {
    if (s.prompt) return <div className={r.side}><header><span>Paste this into {short(toolById(s.tool)?.name)}</span><CopyText text={s.prompt} /></header><pre>{filled(s.prompt)}</pre></div>;
    if (asks.includes(i)) return <div className={r.side}><header>Prompt</header><p>This step comes with a prompt to paste into {short(toolById(s.tool)?.name)}. {w.slug === FREE_FLOW ? <a href={`/login?new=1&returnTo=${encodeURIComponent(`/workflows/${w.slug}`)}`}>Get it with a free account</a> : <a href={unlock}>Get it with Pro</a>}</p></div>;
    return s.tip ? <div className={r.side}><header>Good to know</header><p>{s.tip}</p></div> : null;
  };
  const step = (s: Step, i: number) => { const t = toolById(s.tool), on = done.includes(i);
        return <li key={s.title} id={`step-${i + 1}`} className={`${r.step} ${on ? r.on : ""}`}>
          <div className={r.do}>
            <p className={r.by}>{t && <ToolLogo tool={t} size="row" />}<span>Step {i + 1} with {short(t?.name)}</span></p>
            <h2>{s.title}</h2>
            <p>{s.how}</p>
            {asks.includes(i) && s.tip && <p className={r.hint}>{s.tip}</p>}
            <div className={r.acts}>
              {t && <a href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Open {short(t.name)}<ArrowUpRight size={16} aria-hidden="true" /></a>}
              <button type="button" aria-pressed={on} onClick={() => keep(on ? done.filter((x) => x !== i) : [...done, i])}>{on && <Check size={16} aria-hidden="true" />}{on ? "Done" : "Mark as done"}</button>
            </div>
          </div>
          {side(s, i)}
        </li>; };
  return <>
    <ol className={r.board} style={{ "--n": all, "--at": at } as CSSProperties}>
      <li className={r.track} aria-hidden="true"><i style={{ transform: `scaleX(${at})` }} /><u style={{ left: `${at * 100}%` }} /></li>
      {w.steps.map((s, i) => { const t = toolById(s.tool); return <li key={s.title} className={r.node}><a href={`#step-${i + 1}`} aria-current={i === first ? "step" : undefined}>{t && <ToolLogo tool={t} size="row" />}<b>{s.title}<small>{short(t?.name)}</small></b></a></li>; })}
    </ol>
    <p className={r.count} aria-live="polite"><span>{done.length === all ? "All steps done" : `${done.length} of ${all} steps done`}</span>{done.length > 0 && <button type="button" onClick={() => keep([])}>Start over</button>}</p>
    <ol className={r.steps}>{w.steps.slice(0, gate ? 1 : all).map((s, i) => step(s, i))}</ol>
    {/* a visitor opens step 1; the rest takes a free account */}
    {gate && <div className={g.box} style={{ marginTop: 20 }}><div className={`golide-member ${g.shut}`} style={{ maxHeight: 340 }} inert><ol className={r.steps} start={2}>{w.steps.slice(1).map((s, i) => step(s, i + 1))}</ol></div>{gate}</div>}
  </>;
}
