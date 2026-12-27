import type { Metadata } from "next";
import Link from "next/link";
import { CalendarX, Undo2, Zap } from "lucide-react";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { offerById } from "../../offers";
import { companyId, forSale, paymentsConfigured } from "../../golide-pay";
import CheckoutForm from "../checkout-form";
import { getGolideUser, loginPath } from "../../golide-auth";
import b from "../../biz.module.css";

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
  if (!forSale(o, user?.email || "")) notFound();
  const amount = `$${o.priceUsd % 1 ? o.priceUsd.toFixed(2) : o.priceUsd}`;
  const price = `${amount}${o.interval === "month" ? " / month" : ""}`;
  const monthly = o.interval === "month", after = o.lane === "service" ? "We reply within 24 hours with questions and a plan."
    : o.lane === "listing" ? "We write your page within 24 hours. You check it before it goes live."
    : o.lane === "goclip" ? "Your minutes are in GoClip straight away." : "It opens on your GOLIDE account straight away.";
  return <main className={`neo-site ${b.page}`}><Header />
    <section className={`shell ${b.buy}`}>
      <div>
        <Link className={b.back} href={o.lane === "goclip" ? "/goclip#plans" : o.lane === "listing" ? "/list-your-tool" : o.lane === "service" ? "/services#packages" : "/pricing"}>Back</Link>
        <div className={`${b.card} ${b.receipt}`}>
          <header><div><h1>{o.name}</h1><p>{o.summary}</p></div><strong>{amount}<small>{monthly ? "a month" : "once"}</small></strong></header>
          <ul className={b.ticks}>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          <div className={b.total}><span>To pay today</span><span>{amount}</span></div>
        </div>
        <ul className={b.next}>
          <li><Zap size={19} aria-hidden="true" />{after}</li>
          {monthly && <li><CalendarX size={19} aria-hidden="true" />Renews every 30 days until you cancel. No notice needed.</li>}
          <li><Undo2 size={19} aria-hidden="true" />Not as described? Write within 7 days and we refund you.</li>
        </ul>
      </div>
      <div className={`${b.card} ${b.pay}`}>{user
        ? <><h2>Pay by card</h2><CheckoutForm offerId={o.id} account={paymentsConfigured() ? companyId() : ""} cents={Math.round(o.priceUsd * 100)} monthly={monthly} email={user.email} priceLabel={price} askBrief={o.lane === "service" || o.lane === "listing"} /></>
        : <><h2>Sign in first</h2><p>What you buy is kept on your GOLIDE account, so you can open it on any device.</p><Link className={b.btn} href={loginPath(`/checkout/${o.id}`)}>Sign in or create an account</Link>
          <ul className={b.ways}><li>Card</li><li>Apple Pay</li><li>Google Pay</li></ul></>}
        <p className={b.fine}>Mobile money is coming soon.</p>
      </div>
    </section><Footer /></main>;
}
