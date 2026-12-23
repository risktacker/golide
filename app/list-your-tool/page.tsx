import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { offerById } from "../offers";
import { TOOLS, WORKFLOWS } from "../ai/data";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "List Your AI Tool on GOLIDE",
  description: "Get your AI tool in front of creators, founders and freelancers choosing a tool for a job. Reviewed tool page, workflows, comparisons and a monthly click report.",
  alternates: { canonical: "/list-your-tool" },
};

// Paid listings (operating plan, lane 3). Checkout goes through /checkout/listing or /checkout/featured.
export default function ListYourTool() {
  const listing = offerById("listing")!, featured = offerById("featured")!;
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 110px", maxWidth: 980 }}>
      <h1>List your AI tool on GOLIDE</h1>
      <p style={{ opacity: .8, maxWidth: 680 }}>GOLIDE is where people pick the right AI tool for a specific job. {TOOLS.length} tools, {WORKFLOWS.length} step-by-step workflows and side-by-side comparisons, with prices checked on each official page. A listing puts your tool in that decision.</p>
      <h2>How it works</h2>
      <ol>
        <li>Pay for the listing below and tell us the tool name and website.</li>
        <li>We write the page within 24 hours: features, real prices, pros, cons and limits. You check the facts.</li>
        <li>It goes live, joins matching workflows and comparisons, and you get a click report every month.</li>
      </ol>
      <p style={{ opacity: .7 }}>Honest reviews only: a listing buys a page and placement, never a better verdict. Featured placements are labelled.</p>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginTop: 20 }}>
        {[listing, featured].map((o) => <div key={o.id} className={styles.panel} style={{ padding: 22, display: "grid", gap: 8 }}>
          <strong>{o.name}</strong><span style={{ fontSize: "1.6rem", fontWeight: 700 }}>${o.priceUsd}{o.interval === "month" ? "/mo" : " once"}</span>
          <span style={{ opacity: .8 }}>{o.summary}</span>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          <Link className={styles.btn} href={`/checkout/${o.id}`}>Get listed</Link>
        </div>)}
      </div>
      <p style={{ marginTop: 28 }}>Questions first? <a href="mailto:partners@golidee.com?subject=Listing%20my%20AI%20tool">partners@golidee.com</a></p>
    </section><Footer /></main>;
}
