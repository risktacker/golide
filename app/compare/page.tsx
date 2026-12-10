import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GitCompare } from "lucide-react";
import { Footer, Header } from "../shared";
import AiHead from "../ai/head";
import CompareView, { PAIRS, pairSlug } from "../ai/compare-view";
import ComparePicker from "./compare-picker";
import { toolById } from "../ai/data";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "Compare AI Tools Side by Side: Pricing, Features, Pros and Cons",
  description: "Pick two or three AI tools and see their prices, plans, features, platforms, pros and cons side by side.",
  alternates: { canonical: "/compare" }, openGraph: { url: "/compare" },
};

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const ids = (t || "").split(",").filter(Boolean);
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <AiHead on="compare" icon={<GitCompare size={24} aria-hidden="true" />} title="Compare AI Tools"
        text="Choose up to three tools and see prices, plans, features, platforms, pros and cons side by side. Or add tools from any tool card." />
      <Suspense><ComparePicker /></Suspense>
      {ids.length >= 2 ? <CompareView ids={ids} /> : <p className={styles.count}>Choose at least two tools to compare.</p>}
      <section className={styles.section}>
        <h2>Popular comparisons</h2>
        <div className={styles.pairs}>{PAIRS.map((pr) => <Link key={pairSlug(pr)} className={styles.chip} href={`/compare/${pairSlug(pr)}`}>
          {toolById(pr[0])?.name} vs {toolById(pr[1])?.name}</Link>)}</div>
      </section>
    </div>
    <Footer />
  </main>;
}
