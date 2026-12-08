"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "../free.module.css";

// Make it yours (owner 2026-12-07, after SitePatent asked how a block lines up with someone else's narration): own
// words, colours, the second the move lands, length and background. The live stage plays it (the embed reads ?c=)
// and the embed code carries it. Free: nothing is rendered on our side.
type Inputs = Record<string, string | number | string[]>;
type Settings = { inputs: Inputs; colors: Record<string, string>; at: number; loop: number; bg: "dark" | "green" | "none" };
const NAMES: Record<string, string> = { left: "Left", right: "Right", label: "Label", value: "Number", winner: "Heavier side" };

export function encodeSettings(s: Settings) {
  const json = JSON.stringify(s);
  const bytes = new TextEncoder().encode(json);
  let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export default function MakeItYours({ id, name, group, inputs, colors }:
  { id: string; name: string; group: string; inputs: Inputs; colors: Record<string, string> }) {
  const [s, setS] = useState<Settings>(() => ({ inputs: JSON.parse(JSON.stringify(inputs || {})), colors: { ...(colors || {}) }, at: 1, loop: 6, bg: "dark" }));
  const [note, setNote] = useState("");
  const c = useMemo(() => encodeSettings(s), [s]);
  useEffect(() => {
    const t = setTimeout(() => window.dispatchEvent(new CustomEvent("golide-block-settings", { detail: { c, bg: s.bg } })), 300);
    return () => clearTimeout(t);
  }, [c, s.bg]);
  const set = (patch: Partial<Settings>) => setS((o) => ({ ...o, ...patch }));
  const setInput = (k: string, v: string | number | string[]) => setS((o) => ({ ...o, inputs: { ...o.inputs, [k]: v } }));
  const setColor = (k: string, v: string) => setS((o) => ({ ...o, colors: { ...o.colors, [k]: v } }));
  const swatch = (k: string) => s.colors[k] ? <input type="color" aria-label={`${k} colour`} value={s.colors[k]} onChange={(e) => setColor(k, e.target.value)}/> : null;
  const embed = `<iframe src="https://golidee.com/free/embed?id=${id}&c=${c}${s.bg === "none" ? "&bg=none" : ""}" width="540" height="540" style="border:0" title="${name} (GOLIDE free 3D block)"></iframe>`;
  return <div className={styles.mine}>
    <h2>Make it yours</h2>
    <p className={styles.hint}>Your own words and colours, and the second the move lands, so it falls on your own narration. The stage plays it as you type.</p>
    {group === "metaphor" ? Object.entries(s.inputs).map(([k, v]) => {
      if (k === "winner") return <label key={k}>{NAMES[k]}<select value={String(v)} onChange={(e) => setInput(k, e.target.value)}>
        <option value="left">Left</option><option value="right">Right</option></select></label>;
      if (Array.isArray(v)) return v.map((it, n) => <label key={`${k}${n}`}>Item {n + 1}<span className={styles.pair}>
        <input type="text" maxLength={40} value={it} onChange={(e) => { const a = [...v]; a[n] = e.target.value; setInput(k, a); }}/>{swatch(`item${n}`)}</span></label>);
      return <label key={k}>{NAMES[k] || k}<span className={styles.pair}>
        <input type={typeof v === "number" ? "number" : "text"} maxLength={40} value={v}
          onChange={(e) => setInput(k, typeof v === "number" ? +e.target.value : e.target.value)}/>{(k === "left" || k === "right") && swatch(k)}</span></label>;
    }) : <p className={styles.hint}>This block names its own parts; set when it moves and its background.</p>}
    <div className={styles.row2}>
      <label>The move lands at (seconds)<input type="number" min={0} step={0.1} value={s.at} onChange={(e) => set({ at: Math.max(0, +e.target.value || 0) })}/></label>
      <label>Length (seconds)<input type="number" min={2} max={30} step={0.5} value={s.loop} onChange={(e) => set({ loop: Math.min(30, Math.max(2, +e.target.value || 6)) })}/></label>
    </div>
    <label>Background<select value={s.bg} onChange={(e) => set({ bg: e.target.value as Settings["bg"] })}>
      <option value="dark">Dark</option><option value="green">Green screen</option><option value="none">Transparent</option></select></label>
    <button type="button" className={styles.pack} onClick={async () => {
      try { await navigator.clipboard.writeText(embed); setNote("Embed code copied."); } catch { setNote(embed); }
    }}>Copy embed code</button>
    {note && <p className={styles.hint}>{note}</p>}
  </div>;
}
