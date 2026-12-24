"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./flipbook.module.css";

// A notepad you turn by scrolling (owner 2026-12-24: "as if something is folding"; then "per scroll one page, no lagging").
// ONE scroll turns ONE page, however hard the flick: on a touch screen the browser's own snap points stop at every page
// (scroll-snap-stop: always); with a mouse wheel or trackpad one gesture is one page. The fold is only moves (transforms),
// so the phone's graphics chip draws it and nothing is laid out again while it runs. Without JavaScript, with reduced motion
// or on a very short screen the pages simply follow each other down the page.
export type Leaf = { id: string; name: string; body: ReactNode };

export default function Flipbook({ leaves, label }: { leaves: Leaf[]; label: string }) {
  const book = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const [at, setAt] = useState(0);
  const n = leaves.length;

  useEffect(() => {
    const el = book.current; if (!el) return;
    const stage = el.querySelector<HTMLElement>("[data-stage]")!, pad = el.querySelector<HTMLElement>("[data-pad]")!, root = document.documentElement;
    const parts = [...el.querySelectorAll<HTMLElement>("[data-leaf]")].map((leaf) => ({ leaf, moves: [...leaf.querySelectorAll<HTMLElement>("[data-m]")] }));
    const touch = window.matchMedia("(hover: none), (pointer: coarse)");
    let start = 0, run = 1, H = 1, live = false, tick = 0, now = -1, last = -1;

    // measured when the page changes size, never while it scrolls
    const measure = () => {
      const css = getComputedStyle(stage); live = css.position === "sticky";
      const top = parseFloat(css.top) || 0;
      H = pad.offsetHeight; run = Math.max(1, el.offsetHeight - stage.offsetHeight); start = el.getBoundingClientRect().top + window.scrollY - top;
      root.classList.toggle("book-snap", live && touch.matches);
      now = -1; last = -1; draw();
    };
    const place = (i: number, f: number) => {
      const { leaf, moves: [clip, sheet, under, box, flap] } = parts[i], x = f * H;
      leaf.dataset.state = f >= 1 ? "turned" : f > 0 ? "folding" : "flat";
      clip.style.transform = `translate3d(0,${-x}px,0)`; sheet.style.transform = `translate3d(0,${x}px,0)`;
      under.style.transform = `translate3d(0,${H - x}px,0)`; box.style.transform = `translate3d(0,${H - 2 * x}px,0)`; flap.style.transform = `translate3d(0,${x - H}px,0)`;
    };
    const draw = () => {
      tick = 0;
      if (!live) return;
      const p = Math.min(1, Math.max(0, (window.scrollY - start) / run)) * (n - 1), i = Math.min(n - 1, Math.floor(p)), t = p - i;
      if (i !== now) { parts.forEach((_, k) => { if (k !== i) place(k, k < i ? 1 : 0); }); now = i; }
      place(i, i === n - 1 ? 0 : t < 0.004 ? 0 : t * t * (3 - 2 * t));
      const seen = Math.min(n - 1, Math.round(p));
      if (seen !== last) { last = seen; parts.forEach((x, k) => x.leaf.toggleAttribute("inert", k !== seen)); setAt(seen); }
    };
    const ask = () => { if (!tick) tick = requestAnimationFrame(draw); };
    const spot = (i: number) => Math.round(start + (run * i) / Math.max(1, n - 1));
    goTo.current = (i) => {
      if (live) window.scrollTo({ top: spot(i), behavior: "smooth" }); else document.getElementById(leaves[i].id)?.scrollIntoView({ behavior: "smooth" });
    };

    // a wheel or trackpad gesture is a burst of small steps: the first one turns the page, the rest of the burst is let go
    let quiet = 0, busy = false, turned = 0;
    const onWheel = (e: WheelEvent) => {
      if (!live || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const y = window.scrollY, dir = e.deltaY > 0 ? 1 : -1, p = ((y - start) / run) * (n - 1);
      const from = dir > 0 ? Math.floor(p + 0.02) : Math.ceil(p - 0.02), to = from + dir;
      const inside = y > start - 2 && y < start + run + 2;
      if (busy) { e.preventDefault(); window.clearTimeout(quiet); quiet = window.setTimeout(() => { busy = false; }, Math.max(140, 520 - (Date.now() - turned))); return; }
      if (!inside || to < 0 || to > n - 1) return;                       // before the first and after the last page: the page scrolls on
      e.preventDefault(); busy = true; turned = Date.now(); goTo.current(to);
      quiet = window.setTimeout(() => { busy = false; }, 520);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!live || e.altKey || e.metaKey || e.ctrlKey || (e.target as Element)?.closest?.("input,textarea,select")) return;
      const dir = ["ArrowDown", "PageDown"].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      const p = Math.round(((window.scrollY - start) / run) * (n - 1)), to = p + dir;
      if (!dir || window.scrollY < start - 2 || window.scrollY > start + run + 2 || to < 0 || to > n - 1) return;
      e.preventDefault(); goTo.current(to);
    };

    measure();
    const sized = new ResizeObserver(measure); sized.observe(el); sized.observe(document.body);
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("wheel", onWheel, { passive: false }); window.addEventListener("keydown", onKey);
    return () => { sized.disconnect(); cancelAnimationFrame(tick); window.clearTimeout(quiet); root.classList.remove("book-snap");
      window.removeEventListener("scroll", ask); window.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey); };
  }, [n, leaves]);

  return <div className={s.book} ref={book} style={{ "--n": n } as CSSProperties}>
    {leaves.map((l, i) => <i key={l.id} className={s.stop} aria-hidden="true" style={{ "--i": i } as CSSProperties} />)}
    <div className={s.stage} data-stage>
      <div className={s.pad} data-pad>
        <div className={s.binding} aria-hidden="true" />
        {leaves.map((l, i) => <section key={l.id} id={l.id} className={s.leaf} data-leaf data-state="flat" style={{ zIndex: n - i }} aria-label={l.name}>
          <div className={s.clip} data-m><div className={s.sheet} data-m>{l.body}<span className={s.folio} aria-hidden="true">{i + 1} / {n}</span></div></div>
          <div className={s.under} data-m aria-hidden="true" />
          <div className={s.box} data-m aria-hidden="true"><div className={s.flap} data-m /></div>
        </section>)}
      </div>
      <nav className={s.tabs} aria-label={label}>
        {leaves.map((l, i) => <button key={l.id} type="button" className={i === at ? s.on : undefined} aria-current={i === at ? "true" : undefined} onClick={() => goTo.current(i)}><span>{l.name}</span></button>)}
      </nav>
    </div>
  </div>;
}
