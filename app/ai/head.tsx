import Link from "next/link";
import type { ReactNode } from "react";
import { GitCompare, Workflow, Wrench } from "lucide-react";
import { TOOLS, WORKFLOWS } from "./data";
import styles from "./ai.module.css";

// The quiet page head of the AI section: icon, plain title, one line, and the section's tabs.
export default function AiHead({ icon, title, text, action, on }: { icon: ReactNode; title: string; text: string; action?: ReactNode;
  on: "tools" | "workflows" | "compare" }) {
  return <>
    <section className={styles.head}>
      <span className={styles.headIcon}>{icon}</span>
      <h1>{title}</h1>
      <p>{text}</p>
      {action && <div className={styles.headAction}>{action}</div>}
    </section>
    <nav className={styles.tabs} aria-label="AI section">
      <Link className={on === "tools" ? styles.on : undefined} href="/ai-tools"><Wrench size={15} aria-hidden="true" />AI tools <small>{TOOLS.length}</small></Link>
      <Link className={on === "workflows" ? styles.on : undefined} href="/workflows"><Workflow size={15} aria-hidden="true" />Workflows <small>{WORKFLOWS.length}</small></Link>
      <Link className={on === "compare" ? styles.on : undefined} href="/compare"><GitCompare size={15} aria-hidden="true" />Compare</Link>
    </nav>
  </>;
}
