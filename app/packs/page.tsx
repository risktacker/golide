import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { WORKFLOWS, minutes } from "../ai/data";
import LeadCapture from "../upsell";
import { hasPackAccess } from "./access";
import styles from "../ai/ai.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "12 Free AI Workflow Packs", description: "Every GOLIDE workflow as a printable pack: steps, prompts, tool links and a checklist.", robots: { index: false, follow: true } };

// The lead magnet (operating plan, step 11). Behind one email; each pack is a printable page.
export default async function PacksPage() {
  const open = await hasPackAccess();
  return <main className={`neo-site ${styles.page}`}><Header />
    <div className="shell" style={{ paddingBlock: "40px 90px" }}>
      <h1>12 AI workflow packs</h1>
      <p style={{ maxWidth: 680, opacity: .8 }}>Each pack is one job done start to finish with AI: the steps, the exact prompts, the tools and a checklist. Open one, print it or save it as a PDF.</p>
      {!open ? <LeadCapture source="packs" next="/packs" title="The 12 workflow packs are part of Pro" /> :
        <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
          {WORKFLOWS.map((w) => <Link key={w.slug} href={`/packs/${w.slug}`} className={styles.panel} style={{ display: "block", padding: 18 }}>
            <strong>{w.title}</strong><br /><span style={{ opacity: .7 }}>{w.role} · {minutes(w.minutes)} · {w.level} · {w.steps.length} steps</span>
          </Link>)}
        </div>}
    </div><Footer /></main>;
}
