import type { CSSProperties } from "react";
import ClipPlayer from "../clips/clip-player";
import { SOURCE, type Clip } from "../clips/clips";
import s from "./goclip.module.css";

// The page's picture (owner 2026-12-25): one long recording across the top, its best moments lit, each one dropping into its clip.
const BARS = 30;
const PICKS = [[13, 19], [9, 15], [12, 17], [15, 21], [11, 17]];           // which bars are the moment, clip by clip
const height = (clip: number, bar: number) => 22 + Math.round(34 * Math.abs(Math.sin((clip * BARS + bar) * 1.7) * Math.cos((clip * BARS + bar) * 0.43)));

export default function ClipStage({ clips }: { clips: Clip[] }) {
  return <div className={s.stage}>
    <div className={s.strip}>{clips.slice(0, 5).map((c, n) => {
      const [from, to] = PICKS[n], middle = `${((from + to + 1) / 2 / BARS) * 100}%`;
      return <figure key={c.id}>
        <div className={s.wave} style={{ "--at": middle } as CSSProperties} aria-hidden="true">{Array.from({ length: BARS }, (_, i) => <i key={i} data-on={i >= from && i <= to ? "" : undefined} style={{ height: `${height(n, i) + (i >= from && i <= to ? 40 : 0)}%` }} />)}</div>
        <div className={s.clip}><ClipPlayer id={c.id} title={c.title} /></div>
        <figcaption>{c.title}</figcaption>
      </figure>;
    })}</div>
    <p className={s.credit}>Made by GoClip, with the edit every plan gets. Tap one for sound. Cut from videos by <a href={SOURCE.url} target="_blank" rel="noopener">{SOURCE.name}</a>, who has no part in GOLIDE.</p>
  </div>;
}
