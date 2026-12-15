import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { listArticles } from "./articles";
import LeadCapture from "../lead-capture";
import styles from "../ai/ai.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI Tool Guides: Which Tool for Which Job", description: "Practical guides: the best AI tool for a job, head-to-head picks and step-by-step how-tos, with real prices.", alternates: { canonical: "/guides" } };

export default async function Guides() {
  const items = await listArticles().catch(() => []);
  const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 100px", maxWidth: 860 }}>
      <h1>Guides</h1>
      <p style={{ opacity: .8 }}>Which AI tool to use for a job, how to use it, and what it really costs. New guides most days.</p>
      {items.length === 0 ? <p>First guides are on the way.</p> :
        <div style={{ display: "grid", gap: 14, marginTop: 20 }}>{items.map((a) => <Link key={a.slug} href={`/guides/${a.slug}`} className={styles.panel} style={{ display: "block", padding: 18 }}>
          <strong>{a.title}</strong><br /><span style={{ opacity: .75 }}>{a.description}</span><br /><small style={{ opacity: .6 }}>{date(a.published_at)}</small>
        </Link>)}</div>}
      <LeadCapture source="guides" />
    </section><Footer /></main>;
}
