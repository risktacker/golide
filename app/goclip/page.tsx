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
  { q: "How many clips do I get?", a: "As many good moments as the video holds: about 10 from 15 minutes, about 20 from 40 minutes. You pay for the minutes you put in, never for the clips that come out." },
  { q: "What does the edit do?", a: "Zooms on the strong words, big captions, and motion graphics on what is said: prices and numbers, lists, comparisons, the logos and photos of the things you name. Your own footage and voice stay." },
  { q: "Can I change an edit?", a: "Yes. Pick another look for the graphics, set your own caption colour and logo, or use the plain cut. The version before is kept, so you can go back." },
  { q: "What if a video fails?", a: "You get its minutes back by itself." },
  { q: "Do unused minutes expire?", a: "Minutes of a paid month stay for one more month. Extra minutes you buy never expire. The free minutes start again each month." },
  { q: "Which videos can I use?", a: "Your own, or videos you have permission to clip, for example from a clipping campaign. GoClip can check each clip against the campaign's rules before you post." },
  { q: "How long are my files kept?", a: "3 days, then they are deleted. You can delete everything yourself at any time." },
  { q: "How do I cancel?", a: "From the Whop receipt email or by writing to hello@golidee.com. You keep the plan to the end of the 30 days you paid for. If something does not work as described, write within 7 days of paying and we refund you." },
];

export default async function GoClip({ searchParams }: { searchParams: Promise<{ listed?: string }> }) {
  const listed = (await searchParams).listed === "1";
  const { mode, links, enter } = await goclipMode((await headers()).get("cookie") || "");
  const plans = OFFERS.filter((o) => o.lane === "goclip" && o.interval === "month"), extra = OFFERS.find((o) => o.id === "goclip-minutes-100")!;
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
        <li><b>Every clip is edited</b><span>Motion graphics on what is said, captions in your colour, your logo if you want it.</span></li>
      </ol>
      <h2 id="plans">Plans</h2>
      <div className={styles.plans}>
        <div className={`${p.plan} ${styles.plan}`}><h2>Free</h2><div className={p.price}><b>$0</b></div>
          <ul><li>60 minutes of video a month</li><li>As many clips as the video holds, every one edited</li><li>1 video at a time</li><li>A small &quot;Made with GoClip&quot; tag</li></ul>
          {enter && <Link className={p.cta} href="/goclip/app" prefetch={false}>Start free</Link>}</div>
        {plans.map((o) => <div key={o.id} className={`${p.plan} ${styles.plan} ${o.id === "goclip-pro" ? p.hot : ""}`}><h2>{o.name.replace("GoClip ", "")}</h2>
          <div className={p.price}><b>${o.priceUsd}</b><span>/month</span></div>
          <ul>{o.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          {enter && <Link className={p.cta} href={`/checkout/${o.id}`}>Get {o.name.replace("GoClip ", "")}</Link>}</div>)}
      </div>
      {enter && <div className={p.small} style={{ marginTop: 16 }}><div className={p.item}><div><strong>100 more minutes</strong><span>{extra.summary}</span></div><b>${extra.priceUsd}</b><Link href={`/checkout/${extra.id}`}>Get it</Link></div></div>}
      <p className={p.fine}>Plans renew every 30 days. Cancel any time. <Link href="/goclip/terms">GoClip&apos;s terms</Link></p>
      <Faq items={FAQ} />
    </section><Footer /></main>;
}
