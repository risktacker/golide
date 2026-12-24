"use client";

import { useEffect, useRef, useState } from "react";
import type { FreeBlock } from "./blocks";
import { track } from "../page-tracker";
import { seoFor } from "./seo";
import styles from "./free.module.css";

// Cards of free 3D blocks (the /free library look the owner chose, 2026-12-01). Every card shows its still at once, so
// nothing is ever blank. One card at a time plays live (pointer over it, or on a phone the card in the middle of the
// screen): the live player is an iframe of /free/embed laid over the still, which is hidden once the player runs.
// Light mode: clear stills and ?bg=none, so the objects sit on the light card, no dark panel.
function useLight() {
  const [light, setLight] = useState(true);
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setLight(html.dataset.theme !== "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return light;
}

export default function BlocksGrid({ blocks }: { blocks: FreeBlock[] }) {
  const light = useLight();
  const [playing, setPlaying] = useState("");
  const [ready, setReady] = useState("");
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: none)").matches || !grid.current) return;
    // Owner 2026-12-10 (the page lagged on his phone): every tile scrolled past loaded its own live 3D scene. Now a tile
    // plays only once it has stayed in the middle of the screen for 700 ms.
    let wait = 0;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) {
        const id = (e.target as HTMLElement).dataset.id || "";
        clearTimeout(wait);
        wait = window.setTimeout(() => setPlaying(id), 700);
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    grid.current.querySelectorAll("[data-id]").forEach((el) => io.observe(el));
    return () => { clearTimeout(wait); io.disconnect(); };
  }, [blocks]);

  const key = (id: string) => `${id}-${light ? "l" : "d"}`;
  return <div ref={grid} className={styles.grid}>
    {blocks.map((b) => {
      const on = playing === b.id;
      const live = on && ready === key(b.id);
      return <a data-glow key={b.id} data-id={b.id} href={`/free/${b.id}`} className={styles.card} onPointerEnter={() => setPlaying(b.id)}>
        <span className={styles.stage}>
          <img className={`${styles.still} ${live ? styles.hidden : ""}`} src={`/free/stills/${b.id}${light ? "-clear" : ""}.webp`} alt={seoFor(b.id, b.name, b.use).alt} loading="lazy"/>
          {on && <iframe key={key(b.id)} className={`${styles.live} ${live ? styles.liveOn : ""}`} src={`/free/embed?id=${b.id}${light ? "&bg=none" : ""}`}
            title={`${b.name}, playing live`} tabIndex={-1} aria-hidden="true" onLoad={() => { const k = key(b.id); setTimeout(() => setReady(k), 350); track("play", { block: b.id }); }}/>}
          {live && <span className={styles.liveTag}>LIVE</span>}
          <span className={styles.freeTag}>FREE</span>
        </span>
        <span className={styles.meta}><b>{b.name}</b><span>{b.use}</span></span>
      </a>;
    })}
  </div>;
}
