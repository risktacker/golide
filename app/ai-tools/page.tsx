import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import ToolsBrowser from "../ai/tools-browser";
import { TOOLS } from "../ai/data";
import styles from "../ai/ai.module.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Best AI Tools by Task (2026): Writing, Video, Voice, Coding and Automation",
  description: "A hand-picked directory of the AI tools that do real work: what each one does, who it is best for, whether it has a free plan, and the workflows it is used in.",
  alternates: { canonical: "/ai-tools" }, openGraph: { url: "/ai-tools" },
};

export default function AiToolsPage() {
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: "AI tools by task",
    itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: t.url })) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <section className={styles.head}>
        <nav className={styles.tabs} aria-label="AI section"><Link className={styles.on} href="/ai-tools">AI tools</Link><Link href="/workflows">Workflows</Link></nav>
        <h1>The AI tools that <em>do the work.</em></h1>
        <p>Hand-picked tools, each with what it does, who it is best for and the workflows it belongs in, so you find the right one at the step you need it.</p>
      </section>
      <ToolsBrowser />
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
