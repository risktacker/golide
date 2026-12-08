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
    const arrive = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("roadmap-in"); arrive.unobserve(e.target); }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    const where = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).id);
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => { arrive.observe(s); where.observe(s); });
    return () => { cancelAnimationFrame(frame); arrive.disconnect(); where.disconnect(); document.documentElement.classList.remove("roadmap-ready"); };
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
