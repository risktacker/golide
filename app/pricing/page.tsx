import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { Footer, Header } from "../shared";
import { OFFERS, type Offer } from "../offers";
import { getAccess } from "../access";
import styles from "../ai/ai.module.css";
import p from "./pricing.module.css";
import Faq, { PRICING_FAQ } from "../faq";
import TestimonialsBlock from "../testimonials-block";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pricing: GOLIDE Free, Pro and Premium",
  description: "Free: pick the right AI tool and follow the steps. Pro: every prompt, the printable packs and the 3D video pack. Premium: we set up a workflow for you every month.",
  alternates: { canonical: "/pricing" },
};

// Owner, 15 Dec 2026: one clear page that says what is free, what is Pro and what is Premium.
const PLANS = [
  { id: "free", name: "Free", price: "$0", per: "", line: "Find the right AI tool and see how a job is done.", cta: "Create free account", href: "/login?returnTo=%2Faccount", hot: false },
  { id: "pro", name: "Pro", price: "$7", per: "/month", line: "Do the job yourself, with every prompt and pack in hand.", cta: "Get Pro", href: "/checkout/pro", hot: true },
  { id: "premium", name: "Premium", price: "$19", per: "/month", line: "We set a workflow up for you, every month.", cta: "Get Premium", href: "/checkout/premium", hot: false },
];

// [feature, free, pro, premium]
const ROWS: [string, boolean, boolean, boolean][] = [
  ["40 AI tools with real prices, pros and cons", true, true, true],
  ["Side-by-side comparisons and best-tool guides", true, true, true],
  ["12 workflows: the steps and which tool for each step", true, true, true],
  ["Free 3D icon kit download (needs a free account)", true, true, true],
  ["The exact AI prompt for every workflow step", false, true, true],
  ["12 printable workflow packs (steps, prompts, checklist)", false, true, true],
  ["3D icon video pack (transparent, green-screen, 2K)", false, true, true],
  ["New 3D blocks and video templates as they ship", false, true, true],
  ["One workflow set up in your accounts every month", false, false, true],
  ["Commercial licence for every GOLIDE 3D asset", false, false, true],
  ["Priority answers from Esiah within 24 hours", false, false, true],
];

const price = (o: Offer) => `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}${o.interval === "month" ? "/mo" : ""}`;

export default async function Pricing() {
  const { tier } = await getAccess();
  const current = tier === "guest" ? "" : tier;
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 110px" }}>
      <h1 style={{ marginBottom: 8 }}>Free, Pro or Premium</h1>
      <p className={p.lead}><b>Free</b> shows you which AI tool to use and the steps. <b>Pro</b> gives you the exact prompts and files to do it yourself. <b>Premium</b> means we set it up for you.</p>

      <div className={p.plans}>
        {PLANS.map((pl) => <div key={pl.id} className={`${p.plan} ${pl.hot ? p.hot : ""}`}>
          {pl.hot && <span className={p.badge}>Most popular</span>}
          <h2>{pl.name}</h2>
          <div className={p.price}><b>{pl.price}</b><span>{pl.per}</span></div>
          <p>{pl.line}</p>
          {current === pl.id ? <span className={p.current}>Your plan</span> : <Link className={p.cta} href={pl.href}>{pl.cta}</Link>}
        </div>)}
      </div>

      <div className={p.tableWrap}>
        <table className={p.table}>
          <thead><tr><th>What you get</th>{PLANS.map((pl) => <th key={pl.id}>{pl.name}</th>)}</tr></thead>
          <tbody>{ROWS.map(([label, ...on]) => <tr key={label}><td>{label}</td>{on.map((v, i) => <td key={i} className={p.mark}>
            {v ? <Check size={18} aria-label="Included" /> : <Minus size={18} aria-label="Not included" className={p.no} />}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className={p.fine}>Pro and Premium renew every 30 days. Cancel any time; you keep access to the end of the period you paid for. Payment is by card, Apple Pay or Google Pay on Whop&apos;s secure page.</p>

      <h2 style={{ marginTop: 48 }}>Buy once</h2>
      <div className={p.small}>{OFFERS.filter((o) => o.lane === "product").map((o) => <Item key={o.id} o={o} />)}</div>
      <h2 style={{ marginTop: 36 }}>Done for you</h2>
      <div className={p.small}>{OFFERS.filter((o) => o.lane === "service").map((o) => <Item key={o.id} o={o} />)}</div>
      <h2 style={{ marginTop: 36 }}>For AI tool makers</h2>
      <div className={p.small}>{OFFERS.filter((o) => o.lane === "listing").map((o) => <Item key={o.id} o={o} />)}</div>
      <p className={p.fine} style={{ marginTop: 32 }}>In Zambia? Every checkout also takes Airtel Money and MTN MoMo.</p>
      <TestimonialsBlock />
      <Faq items={PRICING_FAQ} />
    </section><Footer /></main>;
}

function Item({ o }: { o: Offer }) {
  return <div className={p.item}><div><strong>{o.name}</strong><span>{o.summary}</span></div><b>{price(o)}</b><Link href={`/checkout/${o.id}`}>Get it</Link></div>;
}
