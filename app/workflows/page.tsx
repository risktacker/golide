import { seo } from "../seo";
import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import WorkflowsBrowser from "../ai/workflows-browser";
import { Top } from "../ai/ask";
import styles from "../ai/front.module.css";

export const metadata: Metadata = seo("AI Workflows, Step by Step, With Ready Prompts", "Free step-by-step AI workflows for creators, founders, marketers, students and freelancers, with the tool, a tip and a ready prompt for each step.", "/workflows");

export default function WorkflowsPage() {
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <Top on="workflows" title="AI workflows: each step, its tool and a ready prompt" />
      <WorkflowsBrowser />
    </div>
    <Footer />
  </main>;
}
