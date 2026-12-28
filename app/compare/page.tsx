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
import f from "../ai/front.module.css";

export const metadata: Metadata = seo("Compare AI Tools Side by Side: Price, Pros and Cons", "Pick two or three AI tools and see their prices, plans, features, platforms, pros and cons side by side.", "/compare");

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const ids = (t || "").split(",").filter(Boolean);
  return <main className={`neo-site ${f.page}`}>
    <Header />
    <div className="shell">
      <Top on="compare" title="Compare AI tools: prices, plans, pros and cons side by side" />
      <Suspense><ComparePicker /></Suspense>
      {ids.length >= 2 && <div style={{ marginTop: 44 }}><CompareView ids={ids} /></div>}
      <h2 className={f.vsHead}>What people compare most</h2>
      <ul className={f.vs}>{PAIRS.map((pr) => <li key={pairSlug(pr)}><Link href={`/compare/${pairSlug(pr)}`}>
        {pr.map((id, i) => { const t = toolById(id)!, name = <b key="n">{t.name}</b>, cost = <small key="c">{startingPrice(PROFILES[id])}</small>, logo = <ToolLogo key="l" tool={t} size="row" />;
          return <span key={id} className={f.side}>{i ? [logo, cost, name] : [name, cost, logo]}</span>; })}
        <i className={f.mid} aria-hidden="true" /></Link></li>)}</ul>
    </div>
    <Footer />
  </main>;
}
