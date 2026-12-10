import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Footer, Header } from "../../shared";
import { TOOLS, WORKFLOWS, toolLink } from "../../ai/data";
import styles from "../../ai/ai.module.css";

// One page per tool (owner 2026-12-10, the Futurepedia directory model): what it does, who it is for, the workflows
// it is used in and the tools like it, so each tool can be found on its own in search.
export function generateStaticParams() { return TOOLS.map((t) => ({ id: t.id })); }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = TOOLS.find((x) => x.id === id);
  if (!t) return {};
  return { title: `${t.name}: What It Does, Free Plan and How to Use It`, description: `${t.does} Best for: ${t.bestFor.toLowerCase()}.`,
    alternates: { canonical: `/ai-tools/${t.id}` }, openGraph: { url: `/ai-tools/${t.id}` } };
}

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = TOOLS.find((x) => x.id === id);
  if (!t) notFound();
  const flows = WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === t.id));
  const like = TOOLS.filter((x) => x.category === t.category && x.id !== t.id).slice(0, 6);
  const ld = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: t.name, url: t.url, applicationCategory: t.category,
    description: t.does, ...(t.free ? { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } } : {}) };
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <section className={styles.head}>
        <nav className={styles.tabs} aria-label="AI section"><Link className={styles.on} href="/ai-tools">AI tools</Link><Link href="/workflows">Workflows</Link></nav>
        <div className={styles.top}><span className={styles.tag}>{t.category}</span>{t.free && <span className={styles.free}>Free plan</span>}</div>
        <h1>{t.name}</h1>
        <p>{t.does}</p>
        <div className={styles.actions}>
          <a className={styles.btn} href={toolLink(t)} target="_blank" rel={t.ref ? "sponsored noopener" : "noopener"}>Visit {t.name} <ArrowUpRight size={15} aria-hidden="true" /></a>
          <span className={styles.ghost}>Best for: {t.bestFor}</span>
        </div>
      </section>
      {flows.length > 0 && <section className={styles.side}>
        <h2>How to use {t.name} in a workflow</h2>
        <div className={styles.grid}>
          {flows.map((w) => <Link key={w.slug} className={styles.card} href={`/workflows/${w.slug}`}>
            <div className={styles.top}><span className={styles.tag}>{w.role}</span></div>
            <h3>{w.title}</h3>
            <ol className={styles.steps}>{w.steps.filter((s) => s.tool === t.id).map((s) => <li key={s.title}>{s.title}: {s.how}</li>)}</ol>
          </Link>)}
        </div>
      </section>}
      {like.length > 0 && <section className={styles.side}>
        <h2>Other {t.category.toLowerCase()} tools</h2>
        <div className={styles.grid}>
          {like.map((x) => <Link key={x.id} className={styles.card} href={`/ai-tools/${x.id}`}>
            <div className={styles.top}>{x.free && <span className={styles.free}>Free plan</span>}</div>
            <h3>{x.name}</h3><p>{x.does}</p>
          </Link>)}
        </div>
      </section>}
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
