import { seo } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { FREE_FLOW, WORKFLOWS, minutes, toolById } from "../../ai/data";
import { PROFILES } from "../../ai/profiles";
import AiHead from "../../ai/head";
import ToolLogo from "../../ai/logo";
import WorkflowRun from "../../ai/workflow-run";

import { SaveButton } from "../../ai/library";
import GoclipNote from "../../ai/goclip-note";
import LeadCapture from "../../upsell";
import { GatePanel, memberOnly } from "../../gate";
import { atLeast, getAccess } from "../../access";
import f from "../../ai/front.module.css";
import r from "../../ai/run.module.css";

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
  const pro = atLeast(access.tier, "pro") || (!!access.user && w.slug === FREE_FLOW);
  const shown = pro ? w : { ...w, steps: w.steps.map(({ prompt: _p, ...rest }) => rest) };
  const tools = [...new Set(w.steps.map((s) => s.tool))].map(toolById).filter((t) => t !== undefined);
  const ld = { "@context": "https://schema.org", "@type": "HowTo", ...memberOnly, name: w.title, description: w.summary, totalTime: `PT${w.minutes}M`,
    tool: tools.map((t) => ({ "@type": "HowToTool", name: t.name })),
    step: w.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.how })) };
  return <main className={`neo-site ${f.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="workflows" title={w.title} text={w.summary} facts={[minutes(w.minutes), `${w.steps.length} steps`, w.level, `For ${w.role === "Operations" ? "operations" : `${w.role.toLowerCase()}s`}`]}
        action={<SaveButton id={w.slug} kind="flow" label />} />
      <WorkflowRun w={shown} asks={w.steps.flatMap((s, i) => (s.prompt ? [i] : []))} signedIn={!!access.user} gate={access.user ? undefined : <GatePanel back={`/workflows/${w.slug}`} title={`Open the other ${w.steps.length - 1} steps`} />} />
      <h2 className={f.head}>Tools you use here</h2>
      <ul className={r.tools}>
        {tools.map((t) => <li key={t.id}><ToolLogo tool={t} size="row" /><div><h3><Link href={`/ai-tools/${t.id}`}>{t.name}</Link></h3><p>{PROFILES[t.id]?.tagline || t.does}</p></div></li>)}
      </ul>
      {w.slug === "long-video-to-shorts" && <GoclipNote />}
      {access.user && <LeadCapture source={`workflows/${w.slug}`} />}
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
