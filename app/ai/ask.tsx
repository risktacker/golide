"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { TOOLS, WORKFLOWS } from "./data";
import f from "./front.module.css";

/** One filter: what it is, what is chosen, and the phone's or computer's own list over it. */
export function Pick<T extends string>({ value, options, label, onChange }: { value: T; options: readonly (readonly [T, string])[]; label: string; onChange: (v: T) => void }) {
  return <span className={f.pick}><small>{label}</small><b>{options.find(([v]) => v === value)?.[1]}</b><ChevronDown size={16} aria-hidden="true" />
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></span>;
}

/** What the page is, what is on it, and its two neighbours. */
export function Top({ on, title, text }: { on: "tools" | "workflows" | "compare"; title: string; text: string }) {
  const at = (k: typeof on) => (on === k ? { "aria-current": "page" as const } : {});
  return <div className={f.top}><div><h1>{title}</h1><p>{text}</p></div>
    <nav className={f.sib} aria-label="AI section"><Link href="/ai-tools" {...at("tools")}>{TOOLS.length} tools</Link><Link href="/workflows" {...at("workflows")}>{WORKFLOWS.length} workflows</Link><Link href="/compare" {...at("compare")}>Compare</Link></nav></div>;
}
