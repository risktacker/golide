import { seo, thisYear } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import AiHead from "../../ai/head";
import CompareView, { PAIRS, pairSlug } from "../../ai/compare-view";
import { toolById } from "../../ai/data";
import LeadCapture from "../../upsell";
import Gate from "../../gate";
import { getGolideUser } from "../../golide-auth";
import f from "../../ai/front.module.css";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() { return PAIRS.map((p) => ({ pair: pairSlug(p) })); }
const find = (slug: string) => PAIRS.find((p) => pairSlug(p) === slug);

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }): Promise<Metadata> {
  const pr = find((await params).pair);
  if (!pr) return {};
  const [a, b] = pr.map(toolById);
  const short = (n = "") => n.replace(/\s*\(.*?\)/, "");
  return seo(`${short(a?.name)} vs ${short(b?.name)} (${thisYear()}): Price, Pros and Cons`,
    `${a?.name} or ${b?.name}? Prices checked on each official page, features, platforms, pros and cons side by side.`, `/compare/${pairSlug(pr)}`);
}

export default async function PairPage({ params }: { params: Promise<{ pair: string }> }) {
  const pr = find((await params).pair);
  if (!pr) notFound();
  const [a, b] = pr.map(toolById);
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="compare" title={`${a?.name} vs ${b?.name}`}
        text={`Prices, plans, features, platforms, pros and cons side by side, so you can pick the right one for the job.`}
        action={<Link className={f.save} href={`/compare?t=${pr.join(",")}`}>Add a third tool</Link>} />
      <Gate back={`/compare/${pairSlug(pr)}`} title="See the full comparison" room={420}><CompareView ids={pr} /></Gate>
      {await getGolideUser() && <LeadCapture source={`compare/${pairSlug(pr)}`} />}
    </div>
    <Footer />
  </main>;
}
