import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer, Header } from "../shared";
import { GOCLIP_FREE_MINUTES, OFFERS } from "../offers";
import { goclipMode } from "../golide-goclip";
import LeadCapture from "../lead-capture";
import Faq, { type QA } from "../faq";
import ClipStage from "./clip-stage";
import { ready } from "../clips/clips";
import b from "../biz.module.css";
import styles from "./goclip.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { mode } = await goclipMode();
  return {
    title: "GoClip: turn long videos into edited short clips",
    description: "Upload a long video. GoClip finds the best moments, cuts them to vertical with captions and edits them with motion graphics. Plans from $15 a month.",
    alternates: { canonical: "/goclip" },
    ...(mode === "open" ? {} : { robots: { index: false, follow: false } }),       // not in Google before it is open
  };
}

const FAQ: QA[] = [
  { q: "How many clips do I get?", a: "As many good moments as the video holds: about 10 from 15 minutes, about 20 from 40 minutes. You pay for the minutes you put in, never for the clips that come out." },
  { q: "What does a minute count?", a: "One minute of the long video you put in. Clip 10 minutes of it and you use 10 minutes, whether 4 clips come out or 8." },
  { q: "What does the edit do?", a: "Zooms on the strong words, big captions, and motion graphics on what is said: prices and numbers, lists, comparisons, the logos and photos of the things you name. You stay on screen while they play, and you can change the caption style on a finished clip." },
  { q: "Can I change an edit?", a: "Yes. Pick another look for the graphics, set your own caption colour and logo, or use the plain cut. The version before is kept, so you can go back. On Pro you can also swap or take out one graphic, or put your own picture in its place." },
  { q: "How long can one video be?", a: "Up to 3 hours. You pick the part to clip: up to 20 minutes at a time on Free, 60 on Starter, 90 on Pro. Only the part you pick uses your minutes." },
  { q: "What if a video fails?", a: "You get its minutes back by itself." },
  { q: "Do unused minutes expire?", a: "Minutes of a paid month stay for one more month. Extra minutes you buy never expire. Free minutes are given once and last 30 days." },
  { q: "Is there a free plan?", a: `There are a few free spots, not a free plan. Each one gives ${GOCLIP_FREE_MINUTES} minutes of video once, no card needed. A spot is yours when you start your first video, and when they are taken you start on a paid plan.` },
  { q: "Which links can I paste?", a: "YouTube, TikTok, Instagram, Vimeo, Facebook and X. Pro also takes Twitch streams of up to 12 hours: you pick the part to clip. A video in your own Google Drive or Dropbox works too, when it is shared with anyone who has the link, and does not count as one of your links. Anything else: upload the file." },
  { q: "Which videos can I use?", a: "Your own, or videos you have permission to clip, for example from a clipping campaign. GoClip can check each clip against the campaign's rules before you post." },
  { q: "How long are my files kept?", a: "3 days, then they are deleted. You can delete everything yourself at any time." },
  { q: "How do I cancel?", a: "From the Whop receipt email or by writing to billing@golidee.com. You keep the plan to the end of the 30 days you paid for. If something does not work as described, write within 7 days of paying and we refund you." },
];

// How much of one video is clipped at a time, by plan: the same numbers as PLANS in golide-content-engine worker/goclip-saas.js
const LONGEST: Record<string, string> = { free: "20 minutes, 1\u00a0GB", "goclip-starter": "60 minutes, 2\u00a0GB", "goclip-pro": "90 minutes, 2\u00a0GB" };

const LINKS: Record<string, number> = { free: 2, "goclip-starter": 15, "goclip-pro": 30 };
// What each plan's edit has (golide-content-engine remotion/library/catalog.json: 11, 21 and 32 shots)
const EDIT: Record<string, string[]> = {
  free: ["You stay on screen with every graphic", "11 graphic styles", "2 caption styles, any colour"],
  "goclip-starter": ["Follows whoever is talking", "21 graphic styles", "4 caption styles, any colour"],
  "goclip-pro": ["Follows whoever is talking, with the other person or the screen below", "All 32 graphic styles, in your colour with your logo", "All 7 caption styles, any colour", "Swap a graphic or add your own pictures", "A second version of your 2 best clips"],
};
const SOCIAL: Record<string, string> = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok" };

export default async function GoClip({ searchParams }: { searchParams: Promise<{ listed?: string }> }) {
  const listed = (await searchParams).listed === "1";
  const { mode, links, socials = [], free_left: spots = 0, enter } = await goclipMode((await headers()).get("cookie") || "");
  const plans = OFFERS.filter((o) => o.lane === "goclip" && o.interval === "month"), extra = OFFERS.find((o) => o.id === "goclip-minutes-100")!;
  const clips = ready();
  const board = [...(spots > 0 ? [{ id: "free", name: "Free start", price: 0, minutes: String(GOCLIP_FREE_MINUTES), at: "1 video at a time", tag: "Small GoClip tag on your clips", href: "/goclip/app", cta: "Take a free spot" }] : []),
    ...plans.map((o) => ({ id: o.id, name: o.name.replace("GoClip ", ""), price: o.priceUsd, minutes: o.includes[0].split(" ")[0], at: o.includes[3].replace("the same time", "a time"), tag: "No tag", href: `/checkout/${o.id}`, cta: `Get ${o.name.replace("GoClip ", "")}` }))];
  return <main className={`neo-site ${b.page}`}><Header />
    <section className={`shell ${styles.hero}`}>
      <p className={styles.word}>Go<span>Clip</span></p>
      <h1>One long video in. Edited clips out.</h1>
      <p className={styles.lead}>It finds the best moments, cuts them for Shorts, Reels and TikTok, and edits every one with captions and motion graphics.</p>
      {enter ? <><div className={styles.go}><Link className={b.btn} href="/goclip/app" prefetch={false}>{mode === "open" && spots > 0 ? "Start free" : "Open GoClip"} <ArrowRight size={17} aria-hidden="true" /></Link><a className={b.ghost} href="#plans">See plans</a></div>{mode !== "open" && <p className={styles.date}>Opens to everyone on 1 January 2027</p>}</>
        : listed ? <p className={styles.lead}><strong>You are on the list.</strong> We email you when GoClip opens.</p>
        : <div className={styles.soon}><LeadCapture source="goclip" offer="goclip" title="GoClip opens on 1 January 2027" text="Leave your email and you get in first." next="/goclip?listed=1" compact /></div>}
    </section>
    {clips.length > 0 && <section className="shell" id="examples" aria-label="Clips made by GoClip"><ClipStage clips={clips} /></section>}

    <section className={`shell ${styles.sec}`} id="how">
      <h2>How GoClip works</h2>
      {/* the film says GoClip is coming: it leaves by itself the day the switch is on open */}
      {mode !== "open" && <video className={styles.how} src="/films/goclip-full.mp4" poster="/films/goclip-full.jpg" controls playsInline preload="none" />}
      <ol className={styles.steps}>
        <li><b>{links ? "Upload your video, or paste a link" : "Upload your video"}</b><span>Clipping for a campaign? Add its rules and every clip is checked against them.</span></li>
        <li><b>Get scored clips</b><span>Each with a title, a description and hashtags ready to copy.</span></li>
        <li><b>Download and post</b><span>Change a clip&apos;s look, caption colour or logo first if you want.</span></li>
      </ol>
    </section>

    <section className={`shell ${styles.sec}`} id="plans">
      <h2>You pay for the minutes that go in</h2>
      <div className={styles.plans}>{board.map((o) => <div data-glow key={o.id} className={`${styles.plan} ${o.id === "goclip-pro" ? styles.hot : ""}`}>
        <h3>{o.name}</h3>
        <div className={b.cost}>${o.price}{o.price > 0 && <small>/month</small>}</div>
        <p className={styles.min}><b>{o.minutes}</b> {o.price ? "minutes of video a month" : `minutes of video, once. ${spots} spot${spots === 1 ? "" : "s"} left`}</p>
        <ul className={b.ticks}><li>Up to {LONGEST[o.id].split(",")[0]} from one video, files up to {LONGEST[o.id].split(", ")[1]}</li>{links && <li>{LINKS[o.id]} links a month</li>}{socials.length > 0 && o.price > 0 && <li>Post to {socials.map((s) => SOCIAL[s]).join(", ")}</li>}<li>{o.at}</li><li>{o.tag}</li>{EDIT[o.id].map((t) => <li key={t}>{t}</li>)}</ul>
        {enter && <Link className={o.id === "goclip-pro" ? b.btn : b.ghost} href={o.href} prefetch={false}>{o.cta}</Link>}
      </div>)}</div>
      {enter && <Link data-glow className={`${b.offer} ${styles.extra}`} href={`/checkout/${extra.id}`}><h3>100 more minutes</h3><p>For any plan. They never expire.</p><footer><b>${extra.priceUsd}</b><ArrowRight size={19} aria-hidden="true" /></footer></Link>}
      <p className={`${b.fine} ${b.text} ${styles.under}`}>On every plan: all the clips the video holds, every one edited. Plans renew every 30 days, cancel any time. <Link href="/goclip/terms">GoClip&apos;s terms</Link></p>
    </section>
    <section className={`shell ${b.last} ${styles.ask}`}><Faq items={FAQ} /></section>
    <Footer /></main>;
}
