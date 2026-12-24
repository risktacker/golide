"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import styles from "../films.module.css";

// What the company needs to post its film (owner 2026-12-24: "so that they don't struggle when sharing"): the file, its details and a caption.
export default function Share({ name, caption, details, captions }: { name: string; caption: string; details: [string, string][]; captions: boolean }) {
  const [text, setText] = useState(caption);
  const [state, setState] = useState<"" | "copied" | "blocked">("");
  async function copy() {
    try { await navigator.clipboard.writeText(text); setState("copied"); } catch { setState("blocked"); }
    window.setTimeout(() => setState(""), 2500);
  }
  return <section className={styles.share} aria-labelledby="share-title">
    <h2 id="share-title">Ready to share</h2>
    <dl>{details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <label><span>Caption</span><textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} /></label>
    <div className={styles.row}>
      <a className={styles.primary} href={`/films/${name}.mp4?download=1`}><Download size={17} aria-hidden="true" /> Download the video</a>
      <button type="button" className={styles.quiet} onClick={copy}>{state === "copied" ? <><Check size={17} aria-hidden="true" /> Copied</> : <><Copy size={17} aria-hidden="true" /> Copy the caption</>}</button>
      {captions ? <a className={styles.quiet} href={`/films/${name}.srt?download=1`}><Download size={17} aria-hidden="true" /> Captions file</a> : null}
    </div>
    <p role="status" className={styles.note}>{state === "blocked" ? "Copying is blocked here. Select the caption and copy it." : ""}</p>
  </section>;
}
