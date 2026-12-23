import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { OFFERS } from "../offers";
import { goclipMode } from "../golide-goclip";
import LeadCapture from "../lead-capture";
import Faq, { type QA } from "../faq";
import p from "../pricing/pricing.module.css";
import styles from "./goclip.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { mode } = await goclipMode();
  return {
    title: "GoClip: turn long videos into edited short clips",
    description: "Upload a long video. GoClip finds the best moments, cuts them to vertical with captions and edits them with motion graphics. Free plan, no card needed.",
    alternates: { canonical: "/goclip" },
    ...(mode === "open" ? {} : { robots: { index: false, follow: false } }),       // not in Google before it is open
  };
}

const FAQ: QA[] = [
  { q: "What is a pro edit?", a: "Your clip goes to an AI editor that builds motion graphics around what is said: zooms on the strong words, real pages and pictures of the things you name, big numbers and clean captions. Your own footage and sound stay." },
  { q: "What if an edit fails?", a: "You get the credit back by itself. You only pay for clips you can download." },
  { q: "Can I change an edit?", a: "Yes. Each edit comes with 2 changes: a shorter hook, a block out, or anything you type. The version before is kept, so you can go back." },
  { q: "Do unused credits expire?", a: "Credits of a paid month stay for one more month. Extra edits you buy never expire. The free minutes start again each month." },
  { q: "Which videos can I use?", a: "Your own, or videos you have permission to clip, for example from a clipping campaign. GoClip can check each clip against the campaign's rules before you post." },
  { q: "How long are my files kept?", a: "3 days, then they are deleted. You can delete everything yourself at any time." },
  { q: "How do I cancel?", a: "From the Whop receipt email or by writing to billing@golidee.com. You keep the plan to the end of the 30 days you paid for. If something does not work as described, write within 7 days of paying and we refund you." },
];

export default async function GoClip({ searchParams }: { searchParams: Promise<{ listed?: string }> }) {
  const listed = (await searchParams).listed === "1";
  const { mode, links, enter } = await goclipMode((await headers()).get("cookie") || "");
  const plans = OFFERS.filter((o) => o.lane === "goclip" && o.interval === "month"), extra = OFFERS.find((o) => o.id === "goclip-edits-5")!;
  return <main className="neo-site"><Header />
    <section className={`shell ${styles.body}`} style={{ paddingBottom: 110 }}>
      <div className={styles.hero}>
        <p className={styles.word}>Go<span>Clip</span></p>
        <h1>One long video in. Edited clips out.</h1>
        <p>GoClip finds the best moments, cuts them for Shorts, Reels and TikTok, and edits them with motion graphics. Not just captions.</p>
        {enter ? <Link className={styles.go} href="/goclip/app" prefetch={false}>{mode === "open" ? "Start free" : "Open GoClip"}</Link>
          : listed ? <p><strong>You are on the list.</strong> We email you when GoClip opens.</p>
          : <div className={styles.soon}><LeadCapture source="goclip" offer="goclip" title="GoClip opens soon" text="Leave your email and you get in first." next="/goclip?listed=1" compact /></div>}
      </div>
      <ol className={styles.steps}>
        <li><b>{links ? "Paste a link or upload" : "Upload your video"}</b><span>Up to 4 hours or 2 GB. Add the campaign&apos;s rules if you clip for one.</span></li>
        <li><b>Get scored clips</b><span>Each one with captions, a title, a description and hashtags ready to copy.</span></li>
        <li><b>The best are edited</b><span>Motion graphics on what is said, in your colours, with your logo if you want it.</span></li>
      </ol>
      <h2 id="plans">Plans</h2>
      <div className={styles.plans}>
        <div className={`${p.plan} ${styles.plan}`}><h2>Free</h2><div className={p.price}><b>$0</b></div>
          <ul><li>30 minutes of video a month</li><li>Scored clips with captions and post text</li><li>A small &quot;Made with GoClip&quot; tag</li></ul>
          {enter && <Link className={p.cta} href="/goclip/app" prefetch={false}>Start free</Link>}</div>
        {plans.map((o) => <div key={o.id} className={`${p.plan} ${styles.plan} ${o.id === "goclip-pro" ? p.hot : ""}`}><h2>{o.name.replace("GoClip ", "")}</h2>
          <div className={p.price}><b>${o.priceUsd}</b><span>/month</span></div>
          <ul>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          {enter && <Link className={p.cta} href={`/checkout/${o.id}`}>Get {o.name.replace("GoClip ", "")}</Link>}</div>)}
      </div>
      {enter && <div className={p.small} style={{ marginTop: 16 }}><div className={p.item}><div><strong>5 more edits</strong><span>{extra.summary}</span></div><b>${extra.priceUsd}</b><Link href={`/checkout/${extra.id}`}>Get it</Link></div></div>}
      <p className={p.fine}>Plans renew every 30 days. Cancel any time. <Link href="/goclip/terms">GoClip&apos;s terms</Link></p>
      <Faq items={FAQ} />
    </section><Footer /></main>;
}
