"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./flipbook.module.css";

// A notepad you turn by scrolling (owner 2026-12-24: "the way the scroll for a book looks, as if something is folding").
// The pad stays in place; as you scroll, the page on top folds up from its bottom edge and the next one is under it.
// The fold is a real one: the lifted part of the sheet lies over the part still flat. Without JavaScript, with reduced
// motion or on a very short screen the pages simply follow each other down the page.
export type Leaf = { id: string; name: string; body: ReactNode };

export default function Flipbook({ leaves, label }: { leaves: Leaf[]; label: string }) {
  const book = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const n = leaves.length;

  useEffect(() => {
    const el = book.current; if (!el) return;
    const sheets = [...el.querySelectorAll<HTMLElement>("[data-leaf]")];
    let tick = 0;
    const draw = () => {
      tick = 0;
      const pad = el.querySelector<HTMLElement>("[data-pad]")!, stage = pad.parentElement!;
      const run = el.offsetHeight - stage.offsetHeight, top = parseFloat(getComputedStyle(stage).top) || 0;
      const p = run > 0 ? Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / run)) * (n - 1) : 0;
      sheets.forEach((sh, i) => {
        // each page rests while it is read (the first third of its scroll), then folds
        const raw = Math.min(1, Math.max(0, (p - i - 0.3) / 0.7)), f = i === n - 1 ? 0 : raw * raw * (3 - 2 * raw);
        sh.style.setProperty("--fold", f.toFixed(4));
        sh.dataset.state = f >= 1 ? "turned" : f > 0 ? "folding" : "flat";
        sh.toggleAttribute("inert", i !== Math.min(n - 1, Math.round(p + 0.15)) && getComputedStyle(stage).position === "sticky");
      });
      setAt(Math.min(n - 1, Math.round(p + 0.15)));
    };
    const ask = () => { if (!tick) tick = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(tick); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [n]);

  const go = (i: number) => {
    const el = book.current; if (!el) return;
    const stage = el.firstElementChild as HTMLElement;
    if (getComputedStyle(stage).position !== "sticky") { document.getElementById(leaves[i].id)?.scrollIntoView({ behavior: "smooth" }); return; }
    const run = el.offsetHeight - stage.offsetHeight, top = parseFloat(getComputedStyle(stage).top) || 0;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - top + (run * i) / Math.max(1, n - 1) + 2, behavior: "smooth" });
  };

  return <div className={s.book} ref={book} style={{ "--n": n } as CSSProperties}>
    <div className={s.stage}>
      <div className={s.pad} data-pad>
        <div className={s.binding} aria-hidden="true" />
        {leaves.map((l, i) => <section key={l.id} id={l.id} className={s.leaf} data-leaf data-state="flat" style={{ zIndex: n - i }} aria-label={l.name}>
          <div className={s.sheet}>{l.body}<span className={s.folio} aria-hidden="true">{i + 1} / {n}</span></div>
          <div className={s.under} aria-hidden="true" />
          <div className={s.flap} aria-hidden="true" />
        </section>)}
      </div>
      <nav className={s.tabs} aria-label={label}>
        {leaves.map((l, i) => <button key={l.id} type="button" className={i === at ? s.on : undefined} aria-current={i === at ? "true" : undefined} onClick={() => go(i)}><span>{l.name}</span></button>)}
      </nav>
    </div>
  </div>;
}
