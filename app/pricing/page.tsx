import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { OFFERS, type Offer } from "../offers";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "Pricing: GOLIDE Free, Pro and Premium",
  description: "GOLIDE Pro membership, the 3D icon video pack, AI tool listings for makers, and fixed-price workflow setup services. Clear prices, card checkout.",
  alternates: { canonical: "/pricing" },
};

const TIERS = [
  { name: "Free", price: "$0", cta: "Create free account", href: "/login?returnTo=%2Faccount", hot: false,
    has: ["All 40 AI tools with real prices, pros and cons", "Every comparison and category guide", "Workflow steps for 12 jobs", "Free 3D icon kit download"] },
  { name: "Pro", price: "$7/mo", cta: "Get Pro", href: "/checkout/pro", hot: true,
    has: ["Everything in Free", "Every AI prompt in every workflow", "12 printable workflow packs", "3D icon video pack + new blocks as they ship"] },
  { name: "Premium", price: "$19/mo", cta: "Get Premium", href: "/checkout/premium", hot: false,
    has: ["Everything in Pro", "One workflow set up for you each month", "3D source files for commercial work", "Priority answers within 24 hours"] },
];

const GROUPS: { lane: Offer["lane"][]; title: string; text: string }[] = [
  { lane: ["product"], title: "One-off products", text: "Buy once, keep it." },
  { lane: ["service"], title: "Done for you", text: "Fixed prices. We set it up, you use it." },
  { lane: ["listing"], title: "For AI tool makers", text: "Get in front of people choosing a tool right now." },
];
const price = (o: Offer) => `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}${o.interval === "month" ? "/mo" : ""}`;

export default function Pricing() {
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 110px" }}>
      <h1>Free, Pro and Premium</h1>
      <p style={{ opacity: .8, maxWidth: 680 }}>Pick the AI tool for the job for free. Get the exact prompts, packs and premium assets with Pro. Have it set up for you with Premium.</p>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", marginTop: 20 }}>
        {TIERS.map((t) => <div key={t.name} className={styles.panel} style={{ padding: 22, display: "grid", gap: 8, alignContent: "start", outline: t.hot ? "2px solid #f5c84b" : undefined }}>
          <strong>{t.name}</strong><span style={{ fontSize: "1.7rem", fontWeight: 700 }}>{t.price}</span>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{t.has.map((h) => <li key={h}>{h}</li>)}</ul>
          <Link className={styles.btn} href={t.href}>{t.cta}</Link>
        </div>)}
      </div>
      {GROUPS.map((g) => <div key={g.title} style={{ marginTop: 34 }}>
        <h2 style={{ marginBottom: 4 }}>{g.title}</h2><p style={{ opacity: .7, marginTop: 0 }}>{g.text}</p>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
          {OFFERS.filter((o) => g.lane.includes(o.lane)).map((o) => <div key={o.id} className={styles.panel} style={{ padding: 20, display: "grid", gap: 8 }}>
            <strong>{o.name}</strong><span style={{ fontSize: "1.5rem", fontWeight: 700 }}>{price(o)}</span>
            <span style={{ opacity: .8 }}>{o.summary}</span>
            <ul style={{ margin: 0, paddingLeft: 18, opacity: .85 }}>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
            <Link className={styles.btn} href={`/checkout/${o.id}`}>Get it</Link>
          </div>)}
        </div>
      </div>)}
      <p style={{ marginTop: 40, opacity: .7 }}>Paying from Zambia by mobile money? Email <a href="mailto:hello@golidee.com?subject=Mobile%20money%20payment">hello@golidee.com</a> and we will send the details.</p>
    </section><Footer /></main>;
}
