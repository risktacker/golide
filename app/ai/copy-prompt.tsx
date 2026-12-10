"use client";

import { useState } from "react";
import styles from "./ai.module.css";

export default function CopyPrompt({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className={styles.copy} onClick={async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* the prompt stays selectable */ }
  }}>{done ? "Copied" : "Copy prompt"}</button>;
}
