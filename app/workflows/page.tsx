import type { Metadata } from "next";
import { Workflow } from "lucide-react";
import { Footer, Header } from "../shared";
import WorkflowsBrowser from "../ai/workflows-browser";
import AiHead from "../ai/head";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "AI Workflows: Step-by-Step Playbooks With the Right Tool for Each Step",
  description: "Free step-by-step AI workflows for creators, founders, marketers, students and freelancers, with the tool, a tip and a ready prompt for each step.",
  alternates: { canonical: "/workflows" }, openGraph: { url: "/workflows" },
};

export default function WorkflowsPage() {
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="workflows" icon={<Workflow size={24} aria-hidden="true" />} title="AI Workflows"
        text="Step-by-step playbooks for real jobs. Filter by role, copy ready-made prompts, and tick off each step with the right tool." />
      <WorkflowsBrowser />
    </div>
    <Footer />
  </main>;
}
