import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { TOOLS, WORKFLOWS } from "./ai/data";
import { Footer, Header } from "./shared";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import styles from "./home.module.css";
import BlocksGrid from "./free/blocks-grid";
import { loadBlocks } from "./free/blocks";
import freeStyles from "./free/free.module.css";
import StudioShowcase from "./studio-showcase";
import ScrollRoadmap from "./scroll-roadmap";
import ListedOn from "./listed-on";
import PlanBoard from "./plan-board";
import ToolLogo from "./ai/logo";
import { listArticles } from "./guides/articles";
import { goclipMode } from "./golide-goclip";
import b from "./biz.module.css";
import { newTab } from "./new-tab";
import ClipPlayer from "./clips/clip-player";
import { SOURCE, ready } from "./clips/clips";
import FilmLoop from "./films/film-loop";
import { profileOf, startingPrice } from "./ai/profiles";

// The free 3D blocks shown on the front page (the rest are one click away on /free).
const HOME_BLOCKS = ["glass-laptop", "hero-robot", "metaphor-scales", "hero-padlock"];

// The section "Everything GOLIDE does" (owner 2026-12-25: one wide row each, never a block of boxes; what pays comes first).
const FILM = { name: "tonen", label: "A 20-second product film made by GOLIDE", note: "A 20-second film we made of Tonen, on our own. GOLIDE is not affiliated with Tonen." };
const HOME_TOOLS = ["claude", "chatgpt", "gemini", "perplexity", "canva", "elevenlabs"];
const priceLine = (id: string, free: boolean) => { const p = startingPrice(profileOf(id)); return /[$€]/.test(p) ? `${free ? "Free, then " : "From "}${p}` : free ? "Free plan" : p; };

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  // Search wording (2026-12-02): lead with what people type and we can rank for (free 3D icons), then what we sell.
  title: { absolute: "GOLIDE: Find the Right AI Tool for the Job | Free, Pro & Premium" },
  description: "GOLIDE (golidee.com), Lusaka, Zambia: pick the right AI tool for a job with real prices and comparisons, follow step-by-step workflows, get every prompt with Pro, or have it set up with Premium.",
  alternates: { canonical: "/" },
  // A page-level openGraph object replaces the layout's whole openGraph, so the image must be repeated here.
  openGraph: { type: "website", siteName: "GOLIDE", url: "/", title: "GOLIDE: Find the Right AI Tool for the Job", description: "40 AI tools with real prices, step-by-step workflows, Pro prompts and done-for-you setup, from Lusaka, Zambia.", images: [{ url: "/share.webp", width: 1200, height: 630, alt: "GOLIDE digital products, software and technology" }] },
};

// The GOLIDE mark, drawn large: points of light gathered into a G, the last one gold.
const DOTS = Array.from({ length: 11 }, (_, i) => {
  const a = ((-40 + i * 29) * Math.PI) / 180;
  return { x: +(32 + 22 * Math.cos(a)).toFixed(2), y: +(32 + 22 * Math.sin(a)).toFixed(2), r: +(1.6 + i * 0.22).toFixed(2) };
});

function HeroMark() {
  return <svg className={styles.mark} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="golideHalo">
        <stop offset="35%" stopOpacity="0.45" />
        <stop offset="100%" stopOpacity="0" />
      </radialGradient>
    </defs>
    {DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ animationDelay: `${i * 70}ms` }} />)}
    <circle cx={36} cy={32} r={2.2} className={styles.markInner} style={{ animationDelay: "820ms" }} />
    <circle cx={44} cy={32} r={7} className={styles.markHalo} style={{ animationDelay: "960ms" }} />
    <circle cx={44} cy={32} r={3.6} className={styles.markGold} style={{ animationDelay: "960ms" }} />
  </svg>;
}

export default async function Home() {
  // One card for every book and product (owner 2026-12-24): it never grows, however many there are. Its three covers are the
  // featured ones (set in Manage), then the newest.
  const products = (await listPublishedProducts()).sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt);
  const covers = products.filter((x) => x.imageUrl).slice(0, 3);
  const [allBlocks, goclip, guides] = await Promise.all([loadBlocks(), goclipMode((await headers()).get("cookie") || ""), listArticles(3).catch(() => [])]);
  const flagship = goclip.mode === "open";          // GoClip leads the page from the day it opens (owner 2026-12-24)
  const job = WORKFLOWS[0], toolOf = (id: string) => TOOLS.find((t) => t.id === id)!;

  return <main className={`neo-site ${b.page} ${styles.home}`}>
    <Header />
    <ScrollRoadmap />

    <section className={`shell ${styles.hero}`}>
      <div className={styles.heroCopy}>
        <h1>Find the right AI tool, then use it step by step.</h1>
        <p>Say what you want to get done. We show the tool, what it really costs and the steps.</p>
        <form className={styles.heroSearch} action="/ai-tools" method="get" role="search">
          <Search size={18} aria-hidden="true" />
          <input name="q" type="search" placeholder="What do you want to do? e.g. edit video, write, build an app" aria-label="Search AI tools" />
          <button type="submit">Search</button>
        </form>
        <div className={styles.heroLinks}>
          <Link href="/workflows">Workflows</Link>
          <Link href="/compare">Compare tools</Link>
          {flagship && <Link href="/goclip" {...newTab("/goclip")}>GoClip</Link>}
          <Link href="/services">Have it done</Link>
          <a href="#studio">Free course</a>
        </div>
      </div>
      <HeroMark />
      <div className={styles.listed}><ListedOn /></div>
    </section>

    {flagship && <section className={`shell ${styles.block}`} id="goclip" aria-labelledby="goclip-title" data-roadmap="GoClip">
      <div className={b.flag}>
        <div>
          <p className={b.flagName}>Go<span>Clip</span></p>
          <h2 id="goclip-title">One long video in. Edited clips out.</h2>
          <p>It finds the best moments, cuts them for Shorts, Reels and TikTok, and edits every one with captions and motion graphics.</p>
          <div className={b.row}><Link className={b.btn} href="/goclip" {...newTab("/goclip")}>Start with 20 free minutes <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          <p className={b.fine}>Clips cut from videos by {SOURCE.name}, who has no part in GOLIDE.</p>
        </div>
        <div className={b.phones}>
          {ready().slice(0, 2).map((c) => <ClipPlayer key={c.id} id={c.id} title={c.title} />)}
        </div>
      </div>
    </section>}

    <section className={`shell ${styles.block}`} id="everything" aria-labelledby="everything-title" data-roadmap="What we do">
      <div className={styles.blockHead}><h2 id="everything-title">Everything GOLIDE does, in one place.</h2></div>
      <div className={b.rows}>
        <article className={b.lane}>
          <div><h3>Work with us</h3><p>We make the video, the website or the dashboard for you. You know the price before we start.</p>
            <Link className={b.btn} href="/services">See what we make <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <figure><FilmLoop name={FILM.name} label={FILM.label} /><figcaption>{FILM.note}</figcaption></figure>
        </article>
        {!flagship && <article className={b.lane}>
          <div><h3>GoClip</h3><p>One long video in, edited clips out, ready for Shorts, Reels and TikTok.</p>
            <Link className={b.btn} href="/goclip" {...newTab("/goclip")}>{goclip.enter ? "Open GoClip" : "Opens soon, get in first"} <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          <figure><div className={b.reel}>{ready().slice(0, 3).map((c) => <ClipPlayer key={c.id} id={c.id} title={c.title} />)}</div>
            <figcaption>Clips cut from videos by {SOURCE.name}, who has no part in GOLIDE.</figcaption></figure>
        </article>}
        <article className={b.lane}>
          <div><h3>AI tools</h3><p>{TOOLS.length} of them, each with its real price and its limits.</p>
            <Link className={b.ghost} href="/ai-tools">See all {TOOLS.length} <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <div className={b.shelfOf}>
            <ul>{HOME_TOOLS.map(toolOf).map((t) => <li key={t.id}><Link href={`/ai-tools/${t.id}`}><ToolLogo tool={t} /><span><b>{t.name}</b><small>{priceLine(t.id, t.free)}</small></span></Link></li>)}</ul>
            <Link className={b.duel} href="/compare"><ToolLogo tool={toolOf("chatgpt")} size="small" /><ToolLogo tool={toolOf("claude")} size="small" /><span>Not sure which one? Compare two side by side</span><ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </article>
        <article className={b.lane}>
          <div><h3>Workflows</h3><p>{WORKFLOWS.length} jobs from start to finish, each step with its tool and its prompt.</p>
            <Link className={b.ghost} href="/workflows">See all {WORKFLOWS.length} <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <Link className={b.sheet} href={`/workflows/${job.slug}`}><b>{job.title}</b>
            <ol>{job.steps.map((x) => <li key={x.title}><ToolLogo tool={toolOf(x.tool)} size="small" /><span>{x.title}</span><small>{toolOf(x.tool).name}</small></li>)}</ol></Link>
        </article>
        {guides.length > 0 && <article className={b.lane}>
          <div><h3>Guides</h3><p>Which tool to pick and how to use it, written down.</p>
            <Link className={b.ghost} href="/guides">Read the guides <ArrowRight size={17} aria-hidden="true" /></Link></div>
          <ul className={b.reads}>{guides.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}><span>{g.title.replace(/ \(\d{4}\)/, "")}</span><ArrowRight size={18} aria-hidden="true" /></Link></li>)}</ul>
        </article>}
      </div>
    </section>

    <section className={`shell ${styles.block}`} id="plans" aria-labelledby="plans-title" data-roadmap="Plans">
      <div className={styles.blockHead}><h2 id="plans-title">Free, Pro and Premium</h2><Link className={styles.textLink} href="/pricing">What is in each <ArrowRight size={16} aria-hidden="true" /></Link></div>
      <PlanBoard short />
    </section>

    <StudioShowcase />

    {products.length > 0 && <section className={`shell ${styles.block}`} id="digital-products" aria-labelledby="products-title" data-roadmap="Products">
      <Link data-glow className={styles.shelf} href="/digital-products">
        <div className={styles.shelfCopy}>
          <h2 id="products-title">Books and digital products</h2>
          <p>Made by GOLIDE, sold on Whop and Amazon.</p>
          <span className={styles.shelfGo}>See all {products.length > 1 ? products.length : ""} <ArrowRight size={18} aria-hidden="true" /></span>
        </div>
        <div className={styles.covers}>{covers.map((x) => <img key={x.id} src={x.imageUrl} alt={x.name} loading="lazy" />)}</div>
      </Link>
    </section>}

    <section className={`shell ${freeStyles.wrap}`} id="free-3d" aria-labelledby="free-3d-title" data-roadmap="Free 3D" style={{ paddingBlock: "0 96px" }}>
      <div className={freeStyles.head}>
        <div>
          <h2 id="free-3d-title" className={styles.sectionTitle}>Free animated 3D icons and models</h2>
          <p>From our videos, for yours. Point at one to play it.</p>
        </div>
        <div className={freeStyles.actions}>
          <a className={freeStyles.download} href="/api/free/download?from=home">Download all {allBlocks.length}, free</a>
          <Link className={freeStyles.more} href="/free">See them all</Link>
        </div>
      </div>
      <BlocksGrid blocks={HOME_BLOCKS.map((id) => allBlocks.find((b) => b.id === id)).filter((b) => b !== undefined)}/>
      <p className={freeStyles.hint}>Downloading needs a free GOLIDE account.</p>
    </section>

    <section className={`shell ${styles.founder}`} id="founder" aria-labelledby="founder-title" data-roadmap="Founder">
      <img className={styles.founderPhoto} src="/founder/profile-suit-standing.webp?v=20260907-wide" alt="Esiah Kapinga, founder of GOLIDE" loading="lazy" />
      <div>
        <h2 id="founder-title">Built in Lusaka, Zambia.</h2>
        <p>GOLIDE was started by Esiah Kapinga, a microbiologist and software developer who connects science, data and software into tools people can actually use.</p>
        <Link className={styles.textLink} href="/founder">Read the founder story <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>

    <section className={`shell ${styles.contact}`} id="contact" data-roadmap="Contact">
      <h2>Have something you want built?</h2>
      <a className={styles.primary} href="mailto:hello@golidee.com?subject=Hello%20GOLIDE">Email hello@golidee.com <ArrowRight size={18} aria-hidden="true" /></a>
    </section>

    <Footer />
  </main>;
}
