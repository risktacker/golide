"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Check, GitCompare, Link2, Share2, X } from "lucide-react";
import { toolById } from "./data";
import styles from "./ai.module.css";
import f from "./front.module.css";

// Saved tools and the compare list live in this browser (owner 2026-12-10: every button does something real).
type Key = "golide-saved-tools" | "golide-compare" | "golide-saved-flows";
const EVENT = "golide-library";
function read(key: Key): string[] {
  try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v.map(String) : []; } catch { return []; }
}
function write(key: Key, list: string[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* private mode: the button still works for this page */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { key, list } }));
}
export function useList(key: Key): [string[], (next: string[]) => void] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setList(read(key));
    const frame = requestAnimationFrame(sync);
    window.addEventListener(EVENT, sync); window.addEventListener("storage", sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener(EVENT, sync); window.removeEventListener("storage", sync); };
  }, [key]);
  return [list, (next) => { setList(next); write(key, next); }];
}

export function SaveButton({ id, kind = "tool", label = false, bare = false }: { id: string; kind?: "tool" | "flow"; label?: boolean; bare?: boolean }) {
  const [list, set] = useList(kind === "tool" ? "golide-saved-tools" : "golide-saved-flows");
  const on = list.includes(id);
  const Icon = on ? BookmarkCheck : Bookmark;
  return <button type="button" className={bare ? undefined : label ? f.save : `${styles.iconBtn} ${on ? styles.on : ""}`}
    aria-pressed={on} aria-label={on ? "Remove from saved" : "Save"} title={on ? "Saved: tap to remove" : "Save for later"}
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); set(on ? list.filter((x) => x !== id) : [...list, id]); }}>
    <Icon size={label ? 17 : 16} aria-hidden="true" />{label && (on ? "Saved" : "Save")}
  </button>;
}

export function CompareButton({ id, label = false, bare = false }: { id: string; label?: boolean; bare?: boolean }) {
  const [list, set] = useList("golide-compare");
  const on = list.includes(id);
  const full = !on && list.length >= 3;
  return <button type="button" className={bare ? undefined : label ? `${styles.ghost} ${styles.wide}` : `${styles.iconBtn} ${on ? styles.on : ""}`}
    aria-pressed={on} disabled={full} title={full ? "Compare holds 3 tools" : on ? "In compare: tap to remove" : "Add to compare"}
    aria-label={on ? "Remove from compare" : "Add to compare"}
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); set(on ? list.filter((x) => x !== id) : [...list, id]); }}>
    {on ? <Check size={label ? 17 : 16} aria-hidden="true" /> : <GitCompare size={label ? 17 : 16} aria-hidden="true" />}
    {label && (on ? "In compare" : full ? "Compare is full (3)" : "Add to compare")}
  </button>;
}

// The bar at the bottom while tools wait to be compared.
export function CompareTray() {
  const [list, set] = useList("golide-compare");
  if (!list.length) return null;
  const names = list.map((id) => toolById(id)?.name).filter(Boolean).join(", ");
  return <div className={styles.tray} role="region" aria-label="Compare tools">
    <span>{list.length === 1 ? `${names}: add one more to compare` : `Compare ${names}`}</span>
    {list.length > 1 && <Link className={styles.btn} href={`/compare?t=${list.join(",")}`}>Compare now</Link>}
    <button type="button" className={styles.iconBtn} aria-label="Clear compare" onClick={() => set([])}><X size={16} aria-hidden="true" /></button>
  </div>;
}

export function ShareButton({ title }: { title: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className={`${styles.ghost} ${styles.wide}`} onClick={async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 1800); }
    } catch { /* closed the share sheet */ }
  }}>{done ? <><Link2 size={17} aria-hidden="true" />Link copied</> : <><Share2 size={17} aria-hidden="true" />Share</>}</button>;
}
