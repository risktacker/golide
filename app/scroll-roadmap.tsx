"use client";

import { useEffect, useState } from "react";
import styles from "./scroll-roadmap.module.css";

// Owner 2026-12-09 (scroll-craft): the front page reads like a roadmap. Each section arrives whole as it scrolls into
// view (never object by object), and a quiet rail beside the page lights the stop you are at. Without JavaScript, or
// with reduced motion, everything simply shows.
export default function ScrollRoadmap() {
  const [stops, setStops] = useState<{ id: string; name: string }[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-roadmap]")];
    const found = sections.map((s) => ({ id: s.id, name: s.dataset.roadmap || "" })).filter((s) => s.id);
    const frame = requestAnimationFrame(() => setStops(found));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) document.documentElement.classList.add("roadmap-ready");
    // Both ways (owner 2026-12-09): a section arrives scrolling down and scrolling back up, from the side it enters.
    const arrive = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) el.classList.add("roadmap-in");
        else { el.classList.remove("roadmap-in"); el.dataset.from = e.boundingClientRect.top < 0 ? "above" : "below"; }
      }
    }, { rootMargin: "-6% 0px -6% 0px", threshold: 0.06 });
    const where = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).id);
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => { arrive.observe(s); where.observe(s); });
    // Owner 2026-12-10 (white below the 3D section on his phone): a busy phone can deliver the observer late, so every
    // scroll also shows any section that is on screen, and nothing on screen is ever left hidden.
    let tick = 0;
    const sweep = () => {
      tick = 0;
      const h = window.innerHeight;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top < h && r.bottom > 0) s.classList.add("roadmap-in");
      }
    };
    const onScroll = () => { if (!tick) tick = requestAnimationFrame(sweep); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const first = window.setTimeout(sweep, 300);
    return () => { clearTimeout(first); cancelAnimationFrame(tick); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); arrive.disconnect(); where.disconnect(); document.documentElement.classList.remove("roadmap-ready"); };
  }, []);

  if (!stops.length) return null;
  return <nav className={styles.rail} aria-label="On this page">
    <ol>
      {stops.map((s) => <li key={s.id} className={s.id === active ? styles.on : undefined}>
        <a href={`#${s.id}`}><span className={styles.dot} aria-hidden="true" /><span className={styles.name}>{s.name}</span></a>
      </li>)}
    </ol>
  </nav>;
}
