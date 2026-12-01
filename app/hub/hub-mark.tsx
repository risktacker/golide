"use client";

import { useEffect, useState } from "react";
import { EXHIBIT_EVENT, type ExhibitState } from "./hub-driver";
import styles from "./hub.module.css";

// The signature move: the GOLIDE mark is the page's index. Its eleven points belong to the exhibits; they light as the
// visitor reaches each part of GOLIDE and stay lit. The gold point lights only at the close. Points jump to exhibits.
export type MarkExhibit = { id: string; name: string; points: number[] };

const POINTS = Array.from({ length: 11 }, (_, i) => {
  const a = ((-40 + i * 29) * Math.PI) / 180;
  return { x: 32 + 22 * Math.cos(a), y: 32 + 22 * Math.sin(a), r: 1.6 + i * 0.22 };
});

export default function HubMark({ exhibits }: { exhibits: MarkExhibit[] }) {
  const [state, setState] = useState<ExhibitState>({ current: 0, reached: 0, done: false });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setState((e as CustomEvent<ExhibitState>).detail);
    addEventListener(EXHIBIT_EVENT, on);
    return () => removeEventListener(EXHIBIT_EVENT, on);
  }, []);

  const owner = (point: number) => exhibits.findIndex((x) => x.points.includes(point));
  const go = (id: string) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  return <nav className={`${styles.mark} ${state.current > 0 ? styles.markShown : ""} ${open ? styles.markOpen : ""}`} aria-label="On this page">
    <button type="button" className={styles.markButton} aria-expanded={open} aria-controls="hub-index" onClick={() => setOpen((v) => !v)}>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        {POINTS.map((p, i) => {
          const o = owner(i);
          return <circle key={i} cx={p.x} cy={p.y} r={p.r + 0.4}
            className={o <= state.reached ? (o === state.current ? styles.ptNow : styles.ptLit) : styles.pt}/>;
        })}
        <circle cx={44} cy={32} r={3.8} className={state.done ? styles.ptGold : styles.pt}/>
      </svg>
      <span className={styles.srOnly}>Index of this page</span>
    </button>
    <ol id="hub-index" className={styles.markList}>
      {exhibits.map((x, i) => <li key={x.id}>
        <button type="button" onClick={() => go(x.id)} aria-current={i === state.current ? "true" : undefined}
          className={i <= state.reached ? styles.markItemLit : styles.markItem}>{x.name}</button>
      </li>)}
    </ol>
  </nav>;
}
