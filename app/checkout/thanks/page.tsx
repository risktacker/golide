import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../../shared";
import { getGolideUser } from "../../golide-auth";
import { getOrder } from "../../golide-pay";
import { offerById } from "../../offers";
import r from "../../read.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false } };

// Whop sends buyers here. Access is granted by the webhook, so the page shows the order as it stands now.
export default async function Thanks({ searchParams }: { searchParams: Promise<{ order?: string; status?: string }> }) {
  const { order: id, status } = await searchParams;
  const order = id ? await getOrder(id).catch(() => null) : null;
  const offer = order ? offerById(order.offer_id) : undefined;
  const user = await getGolideUser().catch(() => null), mine = !!order && user?.email.toLowerCase() === order.email.toLowerCase(), paid = order?.status === "paid";
  const failed = status === "failed" || status === "canceled";
  const next = offer?.lane === "service" ? "We reply within 24 hours with the plan." : offer?.lane === "listing" ? "We email you within 24 hours to publish your listing." : "";
  return <main className={`neo-site ${r.page}`}><Header />
    <section className={r.done}>
      {failed ? <><h1 className={r.title}>Payment not completed.</h1><p className={r.lede} style={{ marginInline: "auto" }}>Nothing was charged.</p>
        <div className={r.links}><Link href={offer ? `/checkout/${offer.id}` : "/pricing"}>Try again</Link></div></> :
        <><p className={r.eyebrow}>{order?.status === "paid" ? "Paid" : "Confirming"}</p>
          <h1 className={r.title}>{offer && paid ? `${offer.name} is yours.` : paid ? "Thank you." : "Confirming your payment."}</h1>
          <p className={r.lede} style={{ marginInline: "auto" }}>{order?.status === "paid" ? "Access is active." : "This takes a few seconds. Refresh if it stays here."} {next}</p>
          <p className={r.meta}>Receipt to {mine ? order!.email : "your email"} · Order {order?.id || id || "-"}</p>
          <div className={r.links}>{offer?.lane === "goclip" ? <Link href="/goclip/app#minutes">Open GoClip</Link> : <><Link href="/account">Your account</Link><Link href="/packs">Workflow packs</Link></>}</div></>}
    </section><Footer /></main>;
}
