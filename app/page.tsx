import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { ArrowRight, Search } from "lucide-react";
import { TOOLS, WORKFLOWS } from "./ai/data";
import { Footer, Header } from "./shared";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import { marketplaceProductPath } from "./ventures/market-systems/market-links";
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

// The free 3D blocks shown on the front page (the rest are one click away on /free).
const HOME_BLOCKS = ["glass-laptop", "hero-robot", "metaphor-scales", "hero-padlock"];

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
  // Featured products first (set in Manage), then the newest. Up to three.
  const products = (await listPublishedProducts())
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt)
    .slice(0, 3);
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
          {flagship && <Link href="/goclip">GoClip</Link>}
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
          <div className={b.row}><Link className={b.btn} href="/goclip">Start with 60 free minutes</Link></div>
        </div>
        <div className={b.phones}>
          <video src="/studio-work/goclip-tjr.mp4" poster="/studio-work/goclip-tjr.jpg" muted loop playsInline autoPlay preload="none" aria-label="A clip made with GoClip" />
          <img src="/studio-work/clip-c10-still_22.webp" alt="A clip with moving words behind the speaker" loading="lazy" />
        </div>
      </div>
    </section>}

    <section className={`shell ${styles.block}`} id="everything" aria-labelledby="everything-title" data-roadmap="What we do">
      <div className={styles.blockHead}><h2 id="everything-title">Everything GOLIDE does, in one place.</h2></div>
      <div className={b.bento}>
        <Link className={`${b.tile} ${b.t4}`} href="/ai-tools"><h3>AI tools</h3><p>{TOOLS.length} of them, each with its real price and its limits.</p>
          <div className={b.wall}>{TOOLS.slice(0, 24).map((t) => <ToolLogo key={t.id} tool={t} size="small" />)}</div></Link>
        <Link className={`${b.tile} ${b.t2}`} href="/compare"><h3>Compare</h3><p>Two tools side by side, and which to pick.</p>
          <div className={b.versus}><ToolLogo tool={toolOf("chatgpt")} /><em>or</em><ToolLogo tool={toolOf("claude")} /></div></Link>
        <Link className={`${b.tile} ${b.t3}`} href={`/workflows/${job.slug}`}><h3>Workflows</h3><p>{WORKFLOWS.length} jobs from start to finish. This one: {job.title.toLowerCase().replace("youtube", "YouTube")}.</p>
          <ol className={b.mini}>{job.steps.slice(0, 4).map((x) => <li key={x.title}><ToolLogo tool={toolOf(x.tool)} size="small" />{x.title}<small>{toolOf(x.tool).name}</small></li>)}</ol></Link>
        <Link className={`${b.tile} ${b.t3}`} href="/services"><h3>Work with us</h3><p>We make the video, the website or the dashboard for you.</p>
          <div className={b.pic}><img src="/studio-work/gig1-1-cover.webp" alt="" loading="lazy" /></div></Link>
        {guides.length > 0 && <Link className={`${b.tile} ${styles.wide}`} href="/guides"><h3>Guides</h3><p>The newest picks, written down.</p>
          <div className={b.paper}>{guides.map((g) => <span key={g.slug}>{g.title.replace(/ \(\d{4}\)/, "")}</span>)}</div></Link>}
      </div>
    </section>

    <section className={`shell ${styles.block}`} id="plans" aria-labelledby="plans-title" data-roadmap="Plans">
      <div className={styles.blockHead}><h2 id="plans-title">Free, Pro and Premium</h2><Link className={styles.textLink} href="/pricing">What is in each <ArrowRight size={16} aria-hidden="true" /></Link></div>
      <PlanBoard short />
    </section>

    <StudioShowcase />

    {products.length > 0 && <section className={`shell ${styles.block}`} id="digital-products" aria-labelledby="products-title" data-roadmap="Products">
      <div className={styles.blockHead}>
        <h2 id="products-title">Books and digital products</h2>
        <Link className={styles.textLink} href="/digital-products">All products <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={products.length === 1 ? styles.productSolo : styles.productGrid}>
        {products.map((product) => <Link className={styles.product} href={marketplaceProductPath(product.slug)} key={product.id}>
          <div className={styles.productImage}>
            {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : null}
          </div>
          <div className={styles.productBody}>
            <span className={styles.productShelf}>{product.shelf}{product.format ? `, ${product.format.toLowerCase()}` : ""}</span>
            <h3>{product.name}</h3>
            <p>{product.summary}</p>
            <span className={styles.productCta}>{product.priceText ? `${product.priceText}. ` : ""}See the product <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
        </Link>)}
      </div>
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
