import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer, Header } from "../shared";
import { OFFERS } from "../offers";
import { goclipMode } from "../golide-goclip";
import LeadCapture from "../lead-capture";
import Faq, { type QA } from "../faq";
import ClipPlayer from "../clips/clip-player";
import ClipRow from "../clips/clip-row";
import { ready } from "../clips/clips";
import b from "../biz.module.css";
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
  { q: "What does a minute count?", a: "One minute of the long video you put in. Clip 10 minutes of it and you use 10 minutes, whether 4 clips come out or 8." },
  { q: "What does the edit do?", a: "Zooms on the strong words, big captions, and motion graphics on what is said: prices and numbers, lists, comparisons, the logos and photos of the things you name. Your own footage and voice stay." },
  { q: "Can I change an edit?", a: "Yes. Pick another look for the graphics, set your own caption colour and logo, or use the plain cut. The version before is kept, so you can go back." },
  { q: "How long can one video be?", a: "Up to 3 hours. You pick the part to clip: up to 20 minutes at a time on Free, 60 on Starter and Pro, 90 on Studio. Only the part you pick uses your minutes." },
  { q: "What if a video fails?", a: "You get its minutes back by itself." },
  { q: "Do unused minutes expire?", a: "Minutes of a paid month stay for one more month. Extra minutes you buy never expire. The free minutes start again each month." },
  { q: "Which videos can I use?", a: "Your own, or videos you have permission to clip, for example from a clipping campaign. GoClip can check each clip against the campaign's rules before you post." },
  { q: "How long are my files kept?", a: "3 days, then they are deleted. You can delete everything yourself at any time." },
  { q: "How do I cancel?", a: "From the Whop receipt email or by writing to billing@golidee.com. You keep the plan to the end of the 30 days you paid for. If something does not work as described, write within 7 days of paying and we refund you." },
];

// How much of one video is clipped at a time, by plan: the same numbers as PLANS in golide-content-engine worker/goclip-saas.js
const LONGEST: Record<string, string> = { free: "20 minutes, 1\u00a0GB", "goclip-starter": "60 minutes, 2\u00a0GB", "goclip-pro": "60 minutes, 2\u00a0GB", "goclip-studio": "90 minutes, 2\u00a0GB" };

const LINKS: Record<string, number> = { free: 2, "goclip-starter": 15, "goclip-pro": 30, "goclip-studio": 90 };
const SOCIAL: Record<string, string> = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok" };

export default async function GoClip({ searchParams }: { searchParams: Promise<{ listed?: string }> }) {
  const listed = (await searchParams).listed === "1";
  const { mode, links, socials = [], enter } = await goclipMode((await headers()).get("cookie") || "");
  const plans = OFFERS.filter((o) => o.lane === "goclip" && o.interval === "month"), extra = OFFERS.find((o) => o.id === "goclip-minutes-100")!;
  const clips = ready();
  const board = [{ id: "free", name: "Free", price: 0, minutes: "20", at: "1 video at a time", tag: "Small GoClip tag on your clips", href: "/goclip/app", cta: "Start free" },
    ...plans.map((o) => ({ id: o.id, name: o.name.replace("GoClip ", ""), price: o.priceUsd, minutes: o.includes[0].split(" ")[0], at: o.includes[3].replace("the same time", "a time"), tag: "No tag", href: `/checkout/${o.id}`, cta: `Get ${o.name.replace("GoClip ", "")}` }))];
  return <main className={`neo-site ${b.page}`}><Header />
    <section className={`shell ${styles.hero}`}>
      <div>
        <p className={styles.word}>Go<span>Clip</span></p>
        <h1>One long video in. Edited clips out.</h1>
        <p className={styles.lead}>It finds the best moments, cuts them for Shorts, Reels and TikTok, and edits every one with captions and motion graphics.</p>
        {enter ? <div className={b.row}><Link className={b.btn} href="/goclip/app" prefetch={false}>{mode === "open" ? "Start free" : "Open GoClip"} <ArrowRight size={17} aria-hidden="true" /></Link><a className={b.ghost} href="#plans">See plans</a></div>
          : listed ? <p className={styles.lead}><strong>You are on the list.</strong> We email you when GoClip opens.</p>
          : <div className={styles.soon}><LeadCapture source="goclip" offer="goclip" title="GoClip opens on 1 January 2027" text="Leave your email and you get in first." next="/goclip?listed=1" compact /></div>}
      </div>
      {clips.length > 1 && <div className={styles.pair}>{clips.slice(0, 2).map((c) => <ClipPlayer key={c.id} id={c.id} title={c.title} />)}</div>}
    </section>

    {/* the film says GoClip is coming: it leaves by itself the day the switch is on open */}
    {mode !== "open" && <section className={`shell ${b.sec}`} id="how" style={{ paddingTop: 72 }}>
      <h2>How GoClip works</h2>
      <video className={styles.how} src="/films/goclip-full.mp4" poster="/films/goclip-full.jpg" controls playsInline preload="none" />
    </section>}

    {clips.length > 2 && <section className={`shell ${b.sec}`} id="examples" style={{ paddingTop: 72 }}>
      <div className={styles.made}>
        <div><h2>Made by GoClip</h2><p className={styles.lead}>About 15 seconds of each clip, with the edit every plan gets. Tap one for sound.</p></div>
        <div><ClipRow clips={clips.slice(2)} /></div>
      </div>
    </section>}

    <section className={`shell ${b.sec}`} style={{ paddingTop: 88 }}>
      <h2>Three steps</h2>
      <ol className={b.line}>
        <li><b>{links ? "Paste a link or upload" : "Upload your video"}</b><span>Clipping for a campaign? Add its rules and every clip is checked against them.</span></li>
        <li><b>Get scored clips</b><span>Each with a title, a description and hashtags ready to copy.</span></li>
        <li><b>Download and post</b><span>Change a clip&apos;s look, caption colour or logo first if you want.</span></li>
      </ol>
    </section>

    <section className={`shell ${b.sec}`} id="plans" style={{ paddingTop: 88 }}>
      <h2>You pay for the minutes that go in</h2>
      <div className={styles.plans}>{board.map((o) => <div data-glow key={o.id} className={`${styles.plan} ${o.id === "goclip-pro" ? styles.hot : ""}`}>
        <h3>{o.name}</h3>
        <div className={b.cost}>${o.price}{o.price > 0 && <small>/month</small>}</div>
        <p className={styles.min}><b>{o.minutes}</b> minutes of video a month</p>
        <ul className={b.ticks}><li>Up to {LONGEST[o.id].split(",")[0]} from one video, files up to {LONGEST[o.id].split(", ")[1]}</li>{links && <li>{LINKS[o.id]} YouTube links a month</li>}{socials.length > 0 && o.price > 0 && <li>Post to {socials.map((s) => SOCIAL[s]).join(", ")}</li>}<li>{o.at}</li><li>{o.tag}</li></ul>
        {enter && <Link className={o.id === "goclip-pro" ? b.btn : b.ghost} href={o.href} prefetch={false}>{o.cta}</Link>}
      </div>)}</div>
      {enter && <Link data-glow className={`${b.offer} ${styles.extra}`} href={`/checkout/${extra.id}`}><h3>100 more minutes</h3><p>For any plan. They never expire.</p><footer><b>${extra.priceUsd}</b><ArrowRight size={19} aria-hidden="true" /></footer></Link>}
      <p className={`${b.fine} ${b.text}`}>On every plan: all the clips the video holds, every one edited. Plans renew every 30 days, cancel any time. <Link href="/goclip/terms">GoClip&apos;s terms</Link></p>
    </section>
    <section className={`shell ${b.last}`}><Faq items={FAQ} /></section>
    <Footer /></main>;
}
