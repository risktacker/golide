"use client";

import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import styles from "./free-blocks.module.css";

// The 3D blocks from GOLIDE's videos, on the front of golidee.com (owner 2026-12-01: "things which are good shown to
// everybody... when they click each one, that's when it's previewed, the movement, live").
// Redesign 2026-12-01 ("profession and well blended and faded"): one stage whose edges fade into the page, a still of
// the block shown at once (public/free/stills/) and the live player (an iframe of /free/embed, its own three.js page,
// so one 3D context at a time) fading in over it once it is running; blocks picked from tabs of thumbnails.
type Block = { id: string; group: string; name: string; use: string };
const GROUPS = [["metaphor", "Ideas"], ["hero", "Objects"], ["glass", "Devices"]] as const;
const still = (id: string) => `/free/stills/${id}.webp`;
const thumb = (id: string) => `/free/stills/${id}-thumb.webp`;

export default function FreeBlocks() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [current, setCurrent] = useState("metaphor-scales");
  const [picked, setPicked] = useState(false);
  const [liveFor, setLiveFor] = useState("");

  useEffect(() => {
    fetch("/free/blocks.json").then((r) => r.json()).then((d) => setBlocks(d.blocks || [])).catch(() => {});
  }, []);

  const order = useMemo(() => GROUPS.flatMap(([g]) => blocks.filter((b) => b.group === g)), [blocks]);
  useEffect(() => {
    if (picked || !order.length) return;
    const t = setInterval(() => setCurrent((id) => order[(order.findIndex((b) => b.id === id) + 1) % order.length].id), 8000);
    return () => clearInterval(t);
  }, [picked, order]);

  const block = blocks.find((b) => b.id === current);
  const group = block?.group || "metaphor";
  const live = liveFor === current;
  const choose = (id: string) => { setPicked(true); setCurrent(id); };

  return <section className={`shell ${styles.section}`} id="free-3d" aria-labelledby="free-3d-title">
    <div className={styles.head}>
      <h2 id="free-3d-title">The 3D blocks from our videos.</h2>
      <p>Watch any of them move, right here. They&apos;re free to use in your own videos and pages.</p>
    </div>

    <div className={styles.layout}>
      <div className={styles.stage}>
        <img key={`still-${current}`} className={styles.still} src={still(current)} alt="" aria-hidden="true"/>
        <iframe key={current} className={`${styles.player} ${live ? styles.playerOn : ""}`} src={`/free/embed?id=${current}`}
          title={block ? `${block.name}, playing live` : "3D block, playing live"} loading="lazy"
          onLoad={() => { const id = current; setTimeout(() => setLiveFor(id), 450); }}/>
      </div>

      <div className={styles.side}>
        <div className={styles.now} aria-live="polite">
          <span className={`${styles.status} ${live ? styles.statusLive : ""}`}>{live ? "Playing live" : "Loading the live block"}</span>
          <h3>{block?.name || " "}</h3>
          <p>{block?.use || " "}</p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Kinds of block">
          {GROUPS.map(([g, label]) => <button key={g} type="button" role="tab" aria-selected={g === group}
            className={g === group ? styles.tabOn : styles.tab}
            onClick={() => { const first = blocks.find((b) => b.group === g); if (first) choose(first.id); }}>{label}</button>)}
        </div>

        <ul className={styles.strip} role="tabpanel" aria-label={GROUPS.find(([g]) => g === group)?.[1]}>
          {blocks.filter((b) => b.group === group).map((b) => <li key={b.id}>
            <button type="button" className={b.id === current ? styles.pickOn : styles.pick} aria-pressed={b.id === current} onClick={() => choose(b.id)}>
              <img src={thumb(b.id)} alt="" width={240} height={240} loading="lazy"/>
              <span>{b.name.replace(/^Glass /, "")}</span>
            </button>
          </li>)}
        </ul>

        <div className={styles.get}>
          <a className={styles.download} href={`/api/free/download?block=${current}&from=home`}>
            <Download size={17} aria-hidden="true"/> {blocks.length ? `Download all ${blocks.length} blocks` : "Download all blocks"}
          </a>
          <p>Free with a GOLIDE account. <a href="/free/">See every block</a></p>
        </div>
      </div>
    </div>
  </section>;
}
