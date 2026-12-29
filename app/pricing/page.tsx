import { seo } from "../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { Footer, Header } from "../shared";
import { OFFERS, type Offer } from "../offers";
import { PLANS } from "../plans";
import PlanBoard from "../plan-board";
import { getAccess } from "../access";
import b from "../biz.module.css";
import Faq, { PRICING_FAQ } from "../faq";
import TestimonialsBlock from "../testimonials-block";

export const dynamic = "force-dynamic";
export const metadata: Metadata = seo("Pricing: GOLIDE Free, Pro and Premium", "Free: pick the right AI tool and follow the steps. Pro: every prompt, the printable packs and the 3D video pack. Premium: we set up a workflow for you every month.", "/pricing");

// [feature, first plan that has it]: Free 0, Pro 1, Premium 2
const ROWS: [string, number][] = [
  ["40 AI tools with real prices, pros and cons", 0],
  ["Side-by-side comparisons and best-tool guides", 0],
  ["12 workflows: the steps and which tool for each step", 0],
  ["Free 3D icon kit download (needs a free account)", 0],
  ["Saved tools and workflow progress on every device", 0],
  ["One full workflow with every prompt: build an app with Claude Code", 0],
  ["The exact AI prompt for every step of all 12 workflows", 1],
  ["12 printable workflow packs (steps, prompts, checklist)", 1],
  ["3D icon video pack (transparent, green-screen, 2K)", 1],
  ["New 3D blocks and video templates as they ship", 1],
  ["One workflow set up in your accounts every month", 2],
  ["Commercial licence for every GOLIDE 3D asset", 2],
  ["Priority answers from Esiah within 24 hours", 2],
];
// what each plan holds is on the board above: the questions keep to what it does not say
const ASKED = PRICING_FAQ.filter((q) => !/^What (is free|do I get)/.test(q.q));

export default async function Pricing() {
  const { tier } = await getAccess();
  const lane = (l: Offer["lane"]) => OFFERS.filter((o) => o.lane === l);
  return <main className={`neo-site ${b.page}`}><Header />
    <header className={`shell ${b.head}`}><h1>Do it yourself, or have it done</h1><p>Start free. Pay when you want the prompts, or when you want us to do the work.</p></header>
    <section className="shell">
      <PlanBoard current={tier === "guest" ? "" : tier} />
      <details className={b.more}><summary>Compare every feature</summary><div className={b.table}><table>
        <thead><tr><th>What you get</th>{PLANS.map((p) => <th key={p.id}>{p.name}</th>)}</tr></thead>
        <tbody>{ROWS.map(([label, from]) => <tr key={label}><td>{label}</td>{PLANS.map((p, i) => <td key={p.id}>{i >= from ? <Check size={18} aria-label="Included" /> : <Minus size={18} aria-label="Not included" className={b.no} />}</td>)}</tr>)}</tbody>
      </table></div></details>
      <p className={b.fine}>Pro and Premium renew every 30 days. Cancel any time and keep access to the end of the period you paid for.</p>
    </section>
    <section className={`shell ${b.sec}`} style={{ paddingTop: 80 }}><h2>One job, one price</h2>
      <div className={b.offers}>{[...lane("service"), ...lane("product")].map((o) => <Link key={o.id} data-glow className={b.offer} href={`/checkout/${o.id}`}>
        <h3>{o.name}</h3><p>{o.summary}</p><footer><b>${o.priceUsd}</b><ArrowRight size={19} aria-hidden="true" /></footer></Link>)}</div>
      <p className={`${b.fine} ${b.text}`}>Make an AI tool? <Link href="/list-your-tool">List it on GOLIDE</Link> from ${lane("listing")[0].priceUsd}.</p>
    </section>
    <section className={`shell ${b.last}`}><TestimonialsBlock /><Faq items={ASKED} /></section>
    <Footer /></main>;
}
