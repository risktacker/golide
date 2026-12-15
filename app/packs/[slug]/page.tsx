import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { WORKFLOWS, minutes, toolById } from "../../ai/data";
import LeadCapture from "../../upsell";
import { hasPackAccess } from "../access";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  return { title: w ? `${w.title}: Workflow Pack` : "Workflow Pack", robots: { index: false, follow: false } };
}

// One printable pack: steps with tool links (through /go/), the prompts written out, tips and a checklist.
export default async function PackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = WORKFLOWS.find((x) => x.slug === slug);
  if (!w) notFound();
  if (!(await hasPackAccess())) {
    return <main className={`neo-site ${styles.page}`}><Header /><div className="shell" style={{ paddingBlock: "40px 90px" }}>
      <h1>{w.title}: the pack</h1><LeadCapture source={`pack/${w.slug}`} next={`/packs/${w.slug}`} title="This pack is part of Pro" /></div><Footer /></main>;
  }
  const tools = [...new Set(w.steps.map((s) => s.tool))].map(toolById).filter((t) => t !== undefined);
  return <main className={`neo-site ${styles.page}`}><Header />
    <article className="shell" style={{ paddingBlock: "40px 90px", maxWidth: 820 }}>
      <Link href="/packs">All packs</Link>
      <h1 style={{ marginBottom: 6 }}>{w.title}</h1>
      <p style={{ opacity: .75, marginTop: 0 }}>{w.role} · {minutes(w.minutes)} · {w.level} · Result: {w.outcome}</p>
      <p>{w.summary}</p>
      <h2>Tools you need</h2>
      <ul>{tools.map((t) => <li key={t.id}><a href={`/go/${t.id}?src=pack/${w.slug}`} rel="sponsored noopener" target="_blank">{t.name}</a> ({t.category})</li>)}</ul>
      <h2>Steps</h2>
      <ol style={{ display: "grid", gap: 18, paddingLeft: 22 }}>
        {w.steps.map((s, i) => { const t = toolById(s.tool); return <li key={i}>
          <strong>{s.title}</strong>{t && <> with <a href={`/go/${t.id}?src=pack/${w.slug}`} rel="sponsored noopener" target="_blank">{t.name}</a></>}
          <p style={{ margin: "6px 0" }}>{s.how}</p>
          {s.prompt && <pre style={{ whiteSpace: "pre-wrap", padding: 12, borderRadius: 10, border: "1px solid color-mix(in srgb, currentColor 18%, transparent)" }}>{s.prompt}</pre>}
          {s.tip && <p style={{ margin: 0, opacity: .75 }}>Tip: {s.tip}</p>}
        </li>; })}
      </ol>
      <h2>Checklist</h2>
      <ul style={{ listStyle: "none", paddingLeft: 0 }}>{w.steps.map((s, i) => <li key={i}>☐ {s.title}</li>)}<li>☐ Published / delivered</li></ul>
      <p style={{ opacity: .7 }}>Print this page or save it as a PDF from your browser&apos;s share or print menu. Some tool links are affiliate links: GOLIDE may earn a commission at no extra cost to you.</p>
    </article><Footer /></main>;
}
