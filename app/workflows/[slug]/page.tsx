import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock, Gauge, Target } from "lucide-react";
import { Footer, Header } from "../../shared";
import { WORKFLOWS, toolById, toolLink } from "../../ai/data";
import CopyPrompt from "../../ai/copy-prompt";
import styles from "../../ai/ai.module.css";
import Link from "next/link";

export function generateStaticParams() { return WORKFLOWS.map((w) => ({ slug: w.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  if (!w) return {};
  const tools = [...new Set(w.steps.map((s) => toolById(s.tool)?.name).filter(Boolean))].join(", ");
  return { title: `How to ${w.title.charAt(0).toLowerCase()}${w.title.slice(1)} with AI (Step by Step)`,
    description: `${w.summary} Tools: ${tools}.`, alternates: { canonical: `/workflows/${w.slug}` }, openGraph: { url: `/workflows/${w.slug}` } };
}

export default async function WorkflowPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  if (!w) notFound();
  const tools = [...new Set(w.steps.map((s) => s.tool))].map(toolById).filter((t) => t !== undefined);
  const ld = { "@context": "https://schema.org", "@type": "HowTo", name: w.title, description: w.summary, totalTime: `PT${w.minutes}M`,
    tool: tools.map((t) => ({ "@type": "HowToTool", name: t.name })),
    step: w.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.how })) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <section className={styles.head}>
        <nav className={styles.tabs} aria-label="AI section"><Link href="/ai-tools">AI tools</Link><Link className={styles.on} href="/workflows">Workflows</Link></nav>
        <h1>{w.title}</h1>
        <p>{w.summary}</p>
        <div className={styles.meta} style={{ marginTop: 18 }}>
          <span>{w.role}</span>
          <span><Clock size={13} aria-hidden="true" />{w.minutes >= 60 ? `${Math.round(w.minutes / 6) / 10} h` : `${w.minutes} min`}</span>
          <span><Gauge size={13} aria-hidden="true" />{w.level}</span>
          <span><Target size={13} aria-hidden="true" />{w.outcome}</span>
        </div>
      </section>
      <ol className={styles.flow} style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {w.steps.map((s, i) => { const t = toolById(s.tool); return <li key={s.title} className={styles.step}>
          <span className={styles.num}>{i + 1}</span>
          <div>
            <h2>{s.title}</h2>
            <p>{s.how}</p>
            {t && <a className={styles.use} href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Use {t.name} <ArrowUpRight size={14} aria-hidden="true" /></a>}
            {s.prompt && <><div className={styles.prompt}>{s.prompt}</div><CopyPrompt text={s.prompt} /></>}
          </div>
        </li>; })}
      </ol>
      <section className={styles.side}>
        <h2>Tools in this workflow</h2>
        <div className={styles.grid}>
          {tools.map((t) => <Link key={t.id} className={styles.card} href={`/ai-tools/${t.id}`}>
            <div className={styles.top}><span className={styles.tag}>{t.category}</span>{t.free && <span className={styles.free}>Free plan</span>}</div>
            <h3>{t.name}</h3><p>{t.does}</p>
          </Link>)}
        </div>
      </section>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
