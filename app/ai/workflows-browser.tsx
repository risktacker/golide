"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Clapperboard, Clock, GraduationCap, Laptop, Megaphone, Settings2, Sparkles } from "lucide-react";
import { ROLES, WORKFLOWS, minutes, toolById, type Role } from "./data";
import ToolLogo from "./logo";
import { SaveButton, useList } from "./library";
import styles from "./ai.module.css";

// The workflow library (owner 2026-12-10, after Futurepedia's): role filter, and cards with the role, time, level,
// outcome, the first steps on a line, the tools' own logos and how many prompts are ready to copy.
const ROLE_ICON: Record<Role, typeof Briefcase> = { Creator: Clapperboard, Founder: Briefcase, Marketer: Megaphone,
  Student: GraduationCap, Freelancer: Laptop, Operations: Settings2 };
const LEVEL = { Beginner: "green", Intermediate: "amber", Advanced: "red" } as const;

export default function WorkflowsBrowser() {
  const [role, setRole] = useState<Role | "All" | "Saved">("All");
  const [saved] = useList("golide-saved-flows");
  const shown = WORKFLOWS.filter((w) => role === "All" || (role === "Saved" ? saved.includes(w.slug) : w.role === role));
  return <>
    <span className={styles.label}>Filter by role</span>
    <div className={styles.bar}>
      {(["All", ...ROLES, "Saved"] as const).map((r) => <button key={r} type="button" className={`${styles.chip} ${role === r ? styles.on : ""}`}
        aria-pressed={role === r} onClick={() => setRole(r)}>{r === "All" ? "All roles" : r === "Saved" ? `Saved${saved.length ? ` (${saved.length})` : ""}` : r}</button>)}
    </div>
    <p className={styles.count}>{shown.length} workflow{shown.length === 1 ? "" : "s"}</p>
    <div className={styles.grid}>
      {shown.map((w) => {
        const Icon = ROLE_ICON[w.role];
        const tools = [...new Set(w.steps.map((s) => s.tool))].map(toolById).filter((t) => t !== undefined);
        const prompts = w.steps.filter((s) => s.prompt).length;
        return <article data-glow key={w.slug} className={styles.card}>
          <div className={styles.cardIcons}><SaveButton id={w.slug} kind="flow" /></div>
          <div className={styles.cardTop}><span className={styles.roleIcon}><Icon size={22} aria-hidden="true" /></span><span className={`${styles.pill} ${styles.gold}`}>{w.role}</span></div>
          <h2 className={styles.wfTitle}><Link href={`/workflows/${w.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{w.title}</Link></h2>
          <p className={styles.desc}>{w.summary}</p>
          <div className={styles.pills}>
            <span className={styles.pill}><Clock size={12} aria-hidden="true" />{minutes(w.minutes)}</span>
            <span className={`${styles.pill} ${styles[LEVEL[w.level]]}`}>{w.level}</span>
            <span className={`${styles.pill} ${styles.blue}`}><Sparkles size={12} aria-hidden="true" />{w.outcome}</span>
          </div>
          <ol className={styles.timeline}>{w.steps.slice(0, 3).map((s) => <li key={s.title}>{s.title}</li>)}</ol>
          {w.steps.length > 3 && <span className={styles.moreSteps}>+{w.steps.length - 3} more step{w.steps.length - 3 > 1 ? "s" : ""}</span>}
          <div className={styles.foot}>
            <span className={styles.stack}>{tools.slice(0, 5).map((t) => <ToolLogo key={t.id} tool={t} size="small" />)}{tools.length > 5 && <span className={styles.pill}>+{tools.length - 5}</span>}</span>
            {prompts > 0 && <span className={styles.prompts}><Sparkles size={14} aria-hidden="true" />{prompts} prompt{prompts > 1 ? "s" : ""}</span>}
          </div>
          <Link className={`${styles.ghost} ${styles.fill}`} href={`/workflows/${w.slug}`}>View workflow <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>;
      })}
      {!shown.length && <p className={styles.empty}>{role === "Saved" ? "Nothing saved yet. Tap the bookmark on a workflow to keep it here." : "No workflow for this role yet."}</p>}
    </div>
  </>;
}
