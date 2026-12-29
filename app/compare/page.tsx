import { seo } from "../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Footer, Header } from "../shared";
import { Top } from "../ai/ask";
import ToolLogo from "../ai/logo";
import { PROFILES, startingPrice } from "../ai/profiles";
import CompareView, { PAIRS, pairSlug } from "../ai/compare-view";
import ComparePicker from "./compare-picker";
import { toolById } from "../ai/data";
import Gate from "../gate";
import f from "../ai/front.module.css";

export const metadata: Metadata = seo("Compare AI Tools Side by Side: Price, Pros and Cons", "Pick two or three AI tools and see their prices, plans, features, platforms, pros and cons side by side.", "/compare");

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const ids = (t || "").split(",").filter(Boolean);
  return <main className={`neo-site ${f.page}`}>
    <Header />
    <div className="shell">
      <Top on="compare" title="Compare AI tools" text="Prices, plans, pros and cons, side by side." />
      <Suspense><ComparePicker /></Suspense>
      {ids.length >= 2 && <div style={{ marginTop: 44 }}><Gate back={`/compare?t=${ids.join(",")}`} title="See the full comparison" room={420}><CompareView ids={ids} /></Gate></div>}
      <h2 className={f.head}>What people compare most</h2>
      <ul className={f.three}>{PAIRS.map((pr) => { const [a, z] = pr.map((id) => toolById(id)!), cost = (id: string) => startingPrice(PROFILES[id]); return <li key={pairSlug(pr)} className={`${f.card} ${f.pair}`}>
        <span className={f.link}><ToolLogo tool={a} size="row" /><i aria-hidden="true" /><ToolLogo tool={z} size="row" /></span>
        <h3><Link href={`/compare/${pairSlug(pr)}`}>{a.name} or {z.name}</Link></h3><p>{cost(a.id)} against {cost(z.id)}</p></li>; })}</ul>
    </div>
    <Footer />
  </main>;
}
