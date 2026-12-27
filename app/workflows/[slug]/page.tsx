import { seo } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Gauge, Sparkles, Workflow as Flow } from "lucide-react";
import { Footer, Header } from "../../shared";
import { WORKFLOWS, minutes, toolById } from "../../ai/data";
import { PROFILES } from "../../ai/profiles";
import AiHead from "../../ai/head";
import ToolLogo from "../../ai/logo";
import WorkflowRun from "../../ai/workflow-run";

import { SaveButton } from "../../ai/library";
import GoclipNote from "../../ai/goclip-note";
import LeadCapture from "../../upsell";
import { atLeast, getAccess } from "../../access";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() { return WORKFLOWS.map((w) => ({ slug: w.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  if (!w) return {};
  const tools = [...new Set(w.steps.map((s) => toolById(s.tool)?.name).filter(Boolean))].join(", ");
  return seo(`How to ${w.title.charAt(0).toLowerCase()}${w.title.slice(1)}${/\bAI\b|Claude/.test(w.title) ? "" : " with AI"}`, `${w.summary} Tools: ${tools}.`, `/workflows/${w.slug}`);
}

export default async function WorkflowPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  if (!w) notFound();
  // Prompts are Pro (owner, 15 Dec). Strip them on the server so they never reach a free browser.
  const access = await getAccess();
  const pro = atLeast(access.tier, "pro");
  const shown = pro ? w : { ...w, steps: w.steps.map(({ prompt: _p, ...rest }) => rest) };
  const tools = [...new Set(w.steps.map((s) => s.tool))].map(toolById).filter((t) => t !== undefined);
  const ld = { "@context": "https://schema.org", "@type": "HowTo", name: w.title, description: w.summary, totalTime: `PT${w.minutes}M`,
    tool: tools.map((t) => ({ "@type": "HowToTool", name: t.name })),
    step: w.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.how })) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="workflows" icon={<Flow size={24} aria-hidden="true" />} title={w.title} text={w.summary}
        action={<SaveButton id={w.slug} kind="flow" label />} />
      <div className={styles.pills} style={{ marginBottom: 18 }}>
        <span className={`${styles.pill} ${styles.gold}`}>{w.role}</span>
        <span className={styles.pill}><Clock size={12} aria-hidden="true" />{minutes(w.minutes)}</span>
        <span className={styles.pill}><Gauge size={12} aria-hidden="true" />{w.level}</span>
        <span className={`${styles.pill} ${styles.blue}`}><Sparkles size={12} aria-hidden="true" />{w.outcome}</span>
      </div>
      <WorkflowRun w={shown} locked={!pro} signedIn={!!access.user} />
      <section className={styles.section}>
        <h2>Tools in this workflow</h2>
        <div className={styles.grid}>
          {tools.map((t) => <article data-glow key={t.id} className={styles.card}>
            <div className={styles.cardTop}><ToolLogo tool={t} /><div><h2><Link href={`/ai-tools/${t.id}`}>{t.name}</Link></h2>
              <div className={styles.pills}><span className={styles.pill}>{PROFILES[t.id]?.pricing.model}</span></div></div></div>
            <p className={styles.desc}>{PROFILES[t.id]?.tagline || t.does}</p>
          </article>)}
        </div>
      </section>
      {w.slug === "long-video-to-shorts" && <GoclipNote />}
      <LeadCapture source={`workflows/${w.slug}`} next={`/packs/${w.slug}`} title={`Get the ${w.title.toLowerCase()} pack, free`} />
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
