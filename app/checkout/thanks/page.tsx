import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../../shared";
import { getOrder } from "../../golide-pay";
import { offerById } from "../../offers";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false } };

// Whop sends buyers here. Access is granted by the webhook, so the page shows the order as it stands now.
export default async function Thanks({ searchParams }: { searchParams: Promise<{ order?: string; status?: string }> }) {
  const { order: id, status } = await searchParams;
  const order = id ? await getOrder(id).catch(() => null) : null;
  const offer = order ? offerById(order.offer_id) : undefined;
  const failed = status === "failed" || status === "canceled";
  return <main className={`neo-site ${styles.page}`}><Header />
    <section className="shell" style={{ paddingBlock: "60px 110px", maxWidth: 720 }}>
      {failed ? <><h1>Payment not completed</h1><p>Nothing was charged. <Link href={offer ? `/checkout/${offer.id}` : "/pricing"}>Try again</Link>.</p></> :
        <><h1>Thank you{offer ? `: ${offer.name}` : ""}</h1>
          <p>{order?.status === "paid" ? "Payment received. Your access is active." : "We are confirming your payment. This usually takes under a minute; refresh this page."}</p>
          <p>Order <code>{order?.id || id || "-"}</code>. A receipt goes to {order?.email || "your email"}.</p>
          {offer?.lane === "service" && <p>Next: we reply within 24 hours with the plan and the first questions.</p>}
          {offer?.lane === "listing" && <p>Next: we email you within 24 hours to collect your tool details and publish the page.</p>}
          <p><Link href="/account">Your account</Link> · <Link href="/packs">Workflow packs</Link></p></>}
    </section><Footer /></main>;
}
