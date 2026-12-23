import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { offerById } from "../../offers";
import CheckoutForm from "../checkout-form";
import { getGolideUser, loginPath } from "../../golide-auth";
import r from "../../read.module.css";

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
  const amount = `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}`;
  const price = `${amount}${o.interval === "month" ? " / month" : ""}`;
  return <main className={`neo-site ${r.page}`}><Header />
    <section className={r.buy}>
      <div>
        <Link className={r.back} href={o.lane === "goclip" ? "/goclip#plans" : "/pricing"}>← All plans</Link>
        <h1 className={r.product}>{o.name}</h1>
        <p className={r.price}>{amount}{o.interval === "month" && <small> / month</small>}</p>
        <ul className={r.gets}>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
        {o.interval === "month" && <p className={r.fine}>Cancel any time.</p>}
      </div>
      <div className={r.pay}>{user
        ? <><CheckoutForm offerId={o.id} email={user.email} priceLabel={price} askBrief={o.lane === "service" || o.lane === "listing"} /><p className={r.soon}>Mobile money: coming soon.</p></>
        : <><h2>Sign in to buy</h2><p>It unlocks on your GOLIDE account.</p><Link className={r.cta} href={loginPath(`/checkout/${o.id}`)}>Sign in or create an account</Link></>}
      </div>
    </section><Footer /></main>;
}
