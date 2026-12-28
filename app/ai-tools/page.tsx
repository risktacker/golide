import { seo, thisYear } from "../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import ToolsBrowser from "../ai/tools-browser";
import { Top } from "../ai/ask";
import { PRICES_CHECKED } from "../ai/profiles";
import { TOOLS, partnersFirst } from "../ai/data";
import { partnerIds } from "../golide-growth";
import LeadCapture from "../upsell";
import styles from "../ai/front.module.css";

export const dynamic = "force-dynamic";

export const generateMetadata = (): Metadata => seo(`Best AI Tools by Task (${thisYear()}): Prices and Free Plans`, "A hand-picked directory of AI tools that do real work: pricing checked against each official page, what each is best for, pros and cons, and the workflows it is used in.", "/ai-tools");

export default async function AiToolsPage() {
  const partners = await partnerIds();
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: "AI tools by task",
    itemListElement: partnersFirst(TOOLS, partners).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `https://golidee.com/ai-tools/${t.id}` })) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <Top on="tools" title="AI tools" text={`${TOOLS.length} tools that do real work. Prices checked ${PRICES_CHECKED}.`} />
      <ToolsBrowser partners={partners} />
      {partners.length > 0 && <p className={styles.third}>Tools marked Partner are listed first and may pay us a commission. <Link href="/affiliate-disclosure">How we earn money</Link>.</p>}
      <LeadCapture source="ai-tools" />
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
