"use client";

import { useState } from "react";
import { ArrowRight, Clock, Gauge, Target, Workflow } from "lucide-react";
import { ROLES, WORKFLOWS, toolById, type Role } from "./data";
import styles from "./ai.module.css";
import Link from "next/link";

// The workflow library: pick your role, open a workflow and follow it step by step with the tool for each step.
export default function WorkflowsBrowser() {
  const [role, setRole] = useState<Role | "All">("All");
  const shown = WORKFLOWS.filter((w) => role === "All" || w.role === role);
  return <>
    <div className={styles.bar}>
      <span className={styles.label}>Filter by role</span>
      {(["All", ...ROLES] as const).map((r) => <button key={r} type="button" className={`${styles.chip} ${role === r ? styles.on : ""}`}
        aria-pressed={role === r} onClick={() => setRole(r)}>{r === "All" ? "All roles" : r}</button>)}
    </div>
    <div className={styles.grid}>
      {shown.map((w) => <Link key={w.slug} className={styles.card} href={`/workflows/${w.slug}`}>
        <div className={styles.top}>
          <span className={styles.icon}><Workflow size={20} aria-hidden="true" /></span>
          <span className={styles.tag}>{w.role}</span>
        </div>
        <h2>{w.title}</h2>
        <p>{w.summary}</p>
        <div className={styles.meta}>
          <span><Clock size={13} aria-hidden="true" />{w.minutes >= 60 ? `${Math.round(w.minutes / 6) / 10} h` : `${w.minutes} min`}</span>
          <span><Gauge size={13} aria-hidden="true" />{w.level}</span>
          <span><Target size={13} aria-hidden="true" />{w.outcome}</span>
        </div>
        <ol className={styles.steps}>
          {w.steps.slice(0, 3).map((s) => <li key={s.title}>{s.title} <span className={styles.more}>· {toolById(s.tool)?.name}</span></li>)}
        </ol>
        {w.steps.length > 3 && <span className={styles.more}>+{w.steps.length - 3} more steps</span>}
        <span className={styles.ghost}>Open the workflow <ArrowRight size={15} aria-hidden="true" /></span>
      </Link>)}
    </div>
  </>;
}
