import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import WorkflowsBrowser from "../ai/workflows-browser";
import styles from "../ai/ai.module.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Workflows: Step-by-Step Playbooks With the Right Tool for Each Step",
  description: "Free step-by-step AI workflows for creators, founders, marketers, students and freelancers, with the tool and ready prompts for every step.",
  alternates: { canonical: "/workflows" }, openGraph: { url: "/workflows" },
};

export default function WorkflowsPage() {
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <section className={styles.head}>
        <nav className={styles.tabs} aria-label="AI section"><Link href="/ai-tools">AI tools</Link><Link className={styles.on} href="/workflows">Workflows</Link></nav>
        <h1>AI workflows, <em>step by step.</em></h1>
        <p>Real jobs broken into steps, with the tool to use at each one and prompts you can copy. Pick your role and follow along.</p>
      </section>
      <WorkflowsBrowser />
    </div>
    <Footer />
  </main>;
}
