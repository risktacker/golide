import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { OFFERS, type Offer } from "../offers";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "Pricing: GOLIDE Pro, Tool Listings and Workflow Setup",
  description: "GOLIDE Pro membership, the 3D icon video pack, AI tool listings for makers, and fixed-price workflow setup services. Clear prices, card checkout.",
  alternates: { canonical: "/pricing" },
};

const GROUPS: { lane: Offer["lane"][]; title: string; text: string }[] = [
  { lane: ["membership", "product"], title: "For creators", text: "Premium assets and packs on GOLIDE." },
  { lane: ["service"], title: "Done for you", text: "Fixed prices. We set it up, you use it." },
  { lane: ["listing"], title: "For AI tool makers", text: "Get in front of people choosing a tool right now." },
];
const price = (o: Offer) => `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}${o.interval === "month" ? "/mo" : ""}`;

export default function Pricing() {
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 110px" }}>
      <h1>Pricing</h1>
      <p style={{ opacity: .8, maxWidth: 640 }}>Everything on GOLIDE that costs money, in one place. The tool directory, comparisons, workflows and the 12 workflow packs stay free.</p>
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
