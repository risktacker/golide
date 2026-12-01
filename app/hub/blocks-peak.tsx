"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./hub.module.css";
import { useSiteTheme } from "./use-theme";

// Exhibit 2, the peak. The stage holds while scrolling walks the collection: a beat of dark, then one block at a time,
// each landing whole with its label. The still shows at once; the live player (/free/embed, its own three.js page, the
// only WebGL on the front page) fades in over it once it is running.
type Block = { id: string; group: string; name: string; use: string };
const WALK = ["glass-laptop", "hero-robot", "metaphor-scales", "glass-phone", "hero-padlock", "metaphor-funnel", "hero-globe", "metaphor-gauge"];
const KIND: Record<string, string> = { glass: "Glass device", hero: "Object", metaphor: "Idea" };
const SILENCE = 0.05; // a short dark beat after the heading, before the first block

export default function BlocksPeak({ total }: { total: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [at, setAt] = useState(-1);
  const [liveFor, setLiveFor] = useState("");
  const [reduced, setReduced] = useState(false);
  const light = useSiteTheme() === "light";

  useEffect(() => {
    fetch("/free/blocks.json").then((r) => r.json()).then((d: { blocks: Block[] }) => {
      const byId = Object.fromEntries(d.blocks.map((b) => [b.id, b]));
      setBlocks(WALK.map((id) => byId[id]).filter(Boolean));
    }).catch(() => {});
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(m.matches);
    sync(); m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!blocks.length || reduced) return;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const el = root.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      setAt(p < SILENCE ? -1 : Math.min(blocks.length - 1, Math.floor(((p - SILENCE) / (1 - SILENCE)) * blocks.length)));
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(tick); };
    addEventListener("scroll", request, { passive: true }); addEventListener("resize", request); tick();
    return () => { removeEventListener("scroll", request); removeEventListener("resize", request); if (frame) cancelAnimationFrame(frame); };
  }, [blocks, reduced]);

  const shown = reduced ? 0 : at;
  const block = shown >= 0 ? blocks[shown] : undefined;
  const liveKey = block ? `${block.id}-${light ? "l" : "d"}` : "";
  const live = !!block && liveFor === liveKey;
  const download = `/api/free/download?${block ? `block=${block.id}&` : ""}from=home`;

  return <section id="blocks" data-exhibit="" className={`${styles.peak} ${reduced ? styles.peakReduced : ""}`} aria-labelledby="blocks-title">
    {/* the authored silence: dark ground and one heading, then the stage takes over */}
    <div className={styles.peakIntro}>
      <h2 id="blocks-title">Free 3D blocks</h2>
      <p>The {total} moving objects from our videos, playing live in your browser. Free to use in your own videos and pages.</p>
    </div>
    <div ref={root} className={styles.peakPin}>
    <div className={styles.peakStage}>
      <div className={`${styles.peakObject} ${block ? styles.peakObjectOn : ""}`}>
        {block && <img key={`s-${block.id}`} className={`${styles.peakStill} ${live ? styles.peakStillOff : ""}`} src={`/free/stills/${block.id}${light ? "-clear" : ""}.webp`} alt="" aria-hidden="true"/>}
        {block && <iframe key={`${block.id}-${light ? "l" : "d"}`} className={`${styles.peakLive} ${live ? styles.peakLiveOn : ""}`} src={`/free/embed?id=${block.id}${light ? "&bg=none" : ""}`}
          title={`${block.name}, a free 3D block, playing live`} tabIndex={-1}
          onLoad={() => { const k = liveKey; setTimeout(() => setLiveFor(k), 450); }}/>}
      </div>
      <div className={`${styles.peakLabel} ${block ? styles.peakLabelOn : ""}`}>
        <dl className={`${styles.label} ${block ? styles.labelOn : ""}`} aria-live="polite">
          <dt>{block?.name || " "}</dt>
          <dd>{block ? `${KIND[block.group] || "Block"}. ${block.use}` : " "}</dd>
          <dd className={styles.labelMeta}>{live ? "Playing live" : block ? "Starting the live block" : " "}</dd>
        </dl>
        <div className={styles.peakActions}>
          <a className={styles.primary} href={download}>Get the free blocks</a>
          <a className={styles.quiet} href="/free/">See all {total}</a>
        </div>
        <p className={styles.fine}>Free with a GOLIDE account.</p>
      </div>
    </div>
    </div>
  </section>;
}
