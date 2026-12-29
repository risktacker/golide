"use client";
import { useState } from "react";
import s from "./desk.module.css";

export type DayRow = { day: string; label: string; n: number; more: [string, number][] };
// One bar a day. Touch, hover or Tab to a day for its numbers; the same numbers stand in the table under "Day by day".
export default function DayChart({ rows, what }: { rows: DayRow[]; what: string }) {
  const [on, setOn] = useState(-1);
  const most = Math.max(...rows.map((r) => r.n), 0), step = most <= 10 ? 2 : most <= 50 ? 10 : most <= 200 ? 50 : 200;
  const top = Math.max(step, Math.ceil(most / step / 2) * 2 * step), at = rows[on];
  return <div className={s.chart} onMouseLeave={() => setOn(-1)}>
    <span className={s.scale} style={{ top: 38 }}>{top}</span>
    <div className={s.plot} style={{ gridTemplateColumns: `repeat(${rows.length},minmax(0,1fr))` }}>
      {rows.map((r, i) => <button key={r.day} type="button" aria-label={`${r.label}: ${r.n} ${what}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)} onClick={() => setOn(i)}>
        {r.n > 0 && <i style={{ height: `${(r.n / top) * 100}%` }} />}</button>)}
      {at && <div className={s.tip} style={{ left: `clamp(76px,${((on + .5) / rows.length) * 100}%,calc(100% - 76px))` }}><strong>{at.label}</strong><span>{what}<b>{at.n}</b></span>{at.more.map(([k, n]) => <span key={k}>{k}<b>{n}</b></span>)}</div>}
    </div>
    <div className={s.days}><span>{rows[0]?.label}</span><span>{rows[Math.floor(rows.length / 2)]?.label}</span><span>{rows[rows.length - 1]?.label}</span></div>
  </div>;
}
