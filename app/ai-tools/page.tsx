import type { Metadata } from "next";
import Link from "next/link";
import { GitCompare, Wrench } from "lucide-react";
import { Footer, Header } from "../shared";
import ToolsBrowser from "../ai/tools-browser";
import AiHead from "../ai/head";
import { TOOLS } from "../ai/data";
import { HUBS } from "../best/hubs";
import LeadCapture from "../upsell";
import styles from "../ai/ai.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best AI Tools by Task (2026): Pricing, Free Plans and How to Use Them",
  description: "A hand-picked directory of AI tools that do real work: pricing checked against each official page, what each is best for, pros and cons, and the workflows it is used in.",
  alternates: { canonical: "/ai-tools" }, openGraph: { url: "/ai-tools" },
};

export default function AiToolsPage() {
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: "AI tools by task",
    itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `https://golidee.com/ai-tools/${t.id}` })) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="tools" icon={<Wrench size={24} aria-hidden="true" />} title="AI Tools"
        text="Hand-picked tools with real prices, what each is best for, and the workflows they belong in. Save the ones you like or compare up to three."
        action={<Link className={styles.ghost} href="/compare"><GitCompare size={16} aria-hidden="true" />Compare tools</Link>} />
      <nav aria-label="Best tools by job" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 18px" }}>{HUBS.map((h) => <Link key={h.slug} className={styles.ghost} href={`/best/${h.slug}`}>{h.title.replace("Best ", "")}</Link>)}</nav>
      <ToolsBrowser />
      <LeadCapture source="ai-tools" />
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
