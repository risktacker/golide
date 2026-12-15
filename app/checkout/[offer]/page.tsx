import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { offerById } from "../../offers";
import CheckoutForm from "../checkout-form";
import { getGolideUser, loginPath } from "../../golide-auth";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ offer: string }> }): Promise<Metadata> {
  const { offer } = await params;
  const o = offerById(offer);
  return { title: o ? `Get ${o.name}` : "Checkout", robots: { index: false, follow: false } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ offer: string }> }) {
  const { offer } = await params;
  const o = offerById(offer);
  if (!o) notFound();
  const user = await getGolideUser().catch(() => null);
  const price = `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}${o.interval === "month" ? " / month" : ""}`;
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "40px 100px", display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "start" }}>
      <div>
        <Link href="/pricing">All plans and services</Link>
        <h1 style={{ marginBottom: 6 }}>{o.name}</h1>
        <p style={{ fontSize: "1.6rem", fontWeight: 700, margin: "4px 0 12px" }}>{price}</p>
        <p style={{ opacity: .8 }}>{o.summary}</p>
        <ul>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
        {o.interval === "month" && <p style={{ opacity: .7 }}>Renews every 30 days. Cancel any time; access runs to the end of the period you paid for.</p>}
      </div>
      <div className={styles.panel} style={{ padding: 22 }}>{user ? <div style={{ display: "grid", gap: 16 }}><CheckoutForm offerId={o.id} email={user.email} priceLabel={price} askBrief={o.lane === "service" || o.lane === "listing"} /><p style={{ margin: 0, fontSize: 14, opacity: .75 }}>Mobile money (Airtel, MTN, Zamtel): coming soon.</p></div> :
        <div style={{ display: "grid", gap: 10 }}><b>Sign in to buy</b><span style={{ opacity: .8 }}>What you buy unlocks on your GOLIDE account.</span>
          <Link className={styles.btn} href={loginPath(`/checkout/${o.id}`)}>Sign in or create a free account</Link></div>}</div>
    </section><Footer /></main>;
}
