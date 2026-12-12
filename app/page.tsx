import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { TOOLS, WORKFLOWS } from "./ai/data";
import { Footer, Header } from "./shared";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import { marketplaceProductUrl, MARKETPLACE_ORIGIN } from "./ventures/market-systems/market-links";
import styles from "./home.module.css";
import BlocksGrid from "./free/blocks-grid";
import { loadBlocks } from "./free/blocks";
import freeStyles from "./free/free.module.css";
import StudioShowcase from "./studio-showcase";
import ScrollRoadmap from "./scroll-roadmap";

// The free 3D blocks shown on the front page (the rest are one click away on /free).
const HOME_BLOCKS = ["glass-laptop", "hero-robot", "metaphor-scales", "glass-phone", "hero-padlock", "metaphor-funnel", "hero-globe", "metaphor-gauge"];

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  // Search wording (2026-12-02): lead with what people type and we can rank for (free 3D icons), then what we sell.
  title: { absolute: "GOLIDE: Free 3D Icons, Digital Products and Practical Tools" },
  description: "Free animated 3D icons and models, digital products and practical tools, explainer videos, websites and web apps from GOLIDE in Lusaka, Zambia.",
  alternates: { canonical: "/" },
  // A page-level openGraph object replaces the layout's whole openGraph, so the image must be repeated here.
  openGraph: { type: "website", siteName: "GOLIDE", url: "/", title: "GOLIDE: Free 3D Icons, Digital Products and Practical Tools", description: "Free animated 3D icons and models for videos, presentations and websites, plus digital products, templates, practical tools and software from GOLIDE.", images: [{ url: "/share.webp", width: 1200, height: 630, alt: "GOLIDE digital products, software and technology" }] },
};

// Everything GOLIDE runs, with an honest status for each.
const doors = [
  { name: "Marketplace", text: "Digital products you can buy and use today: toolkits, templates and systems for your career, business and daily work.", status: "Open now", live: true, href: MARKETPLACE_ORIGIN + "/", external: true },
  { name: "Free 3D library", text: "22 animated 3D icons from our videos. Free to watch and download, or get them as video files for your edits.", status: "Open now", live: true, href: "/free", external: false },
  { name: "Studio", text: "Our content engine. It turns what is new in AI into short, clear lessons and a free course on YouTube.", status: "Watch the lessons", live: true, href: "#studio", external: true },
  { name: "AI tools and workflows", text: `${TOOLS.length} AI tools with real prices, side-by-side comparisons and step-by-step workflows with prompts.`, status: "Open now", live: true, href: "/ai-tools", external: false },
  { name: "Research", text: "Public-health dashboards, bioinformatics and data analysis, written up as case studies with the work behind them.", status: "Active", live: true, href: "/research", external: false },
  { name: "Work with us", text: "Need an automation, a dashboard or a custom tool? Tell us what you are trying to get done.", status: "Taking requests", live: true, href: "/services", external: false },
];

const research = [
  { title: "Malaria facility intelligence", field: "Public health data", image: "/dhis2-card.webp", href: "/projects/malaria" },
  { title: "Tinospora phylogenetics", field: "Computational biology", image: "/tinospora.webp", href: "/projects/tinospora" },
  { title: "Child mortality patterns", field: "Global health", image: "/unicef.webp", href: "/projects/child-mortality" },
];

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
  const allBlocks = await loadBlocks();

  return <main className={`neo-site ${styles.home}`}>
    <Header />
    <ScrollRoadmap />

    <section className={`shell ${styles.hero}`}>
      <div className={styles.heroCopy}>
        <h1>Find the right AI tool, then use it step by step.</h1>
        <p>{TOOLS.length} hand-picked AI tools with real prices, {WORKFLOWS.length} workflows with prompts to copy, free 3D icons and a free Claude Code course.</p>
        <form className={styles.heroSearch} action="/ai-tools" method="get" role="search">
          <Search size={18} aria-hidden="true" />
          <input name="q" type="search" placeholder="What do you want to do? e.g. edit video, write, build an app" aria-label="Search AI tools" />
          <button type="submit">Search</button>
        </form>
        <div className={styles.heroLinks}>
          <Link href="/workflows">Workflows</Link>
          <Link href="/compare">Compare tools</Link>
          <Link href="/free">Free 3D icons</Link>
          <a href="#studio">Free course</a>
          <a href={MARKETPLACE_ORIGIN + "/"}>Marketplace</a>
        </div>
      </div>
      <HeroMark />
    </section>

    <section className={`shell ${freeStyles.wrap}`} id="free-3d" aria-labelledby="free-3d-title" data-roadmap="Free 3D" style={{ paddingBlock: "24px 72px" }}>
      <div className={freeStyles.head}>
        <div>
          <h2 id="free-3d-title" className={styles.sectionTitle}>Free animated 3D icons and models</h2>
          <p>The 3D icons from our videos, playing live: point at one, or scroll to it on a phone. Free for your explainer videos, presentations and websites.</p>
        </div>
        <div className={freeStyles.actions}>
          <a className={freeStyles.download} href="/api/free/download?from=home">Download all {allBlocks.length}, free</a>
          <Link className={freeStyles.more} href="/free">See all 22 free 3D icons</Link>
        </div>
      </div>
      <BlocksGrid blocks={HOME_BLOCKS.map((id) => allBlocks.find((b) => b.id === id)).filter((b) => b !== undefined)}/>
      <p className={freeStyles.hint}>Downloading needs a free GOLIDE account.</p>
    </section>

    <StudioShowcase />

    <section className={`shell ${styles.doorsSection}`} id="everything" aria-labelledby="everything-title" data-roadmap="Everything">
      <h2 id="everything-title">Everything GOLIDE does, in one place.</h2>
      <ul className={styles.doors}>
        {doors.map((door) => {
          const inner = <>
            <span className={styles.doorName}>{door.name}</span>
            <span className={styles.doorText}>{door.text}</span>
            <span className={door.live ? styles.statusLive : styles.status}>{door.status}</span>
            <ArrowUpRight className={styles.doorArrow} size={22} aria-hidden="true" />
          </>;
          return <li key={door.name}>
            {door.external
              ? <a className={styles.door} href={door.href}>{inner}</a>
              : <Link className={styles.door} href={door.href}>{inner}</Link>}
          </li>;
        })}
      </ul>
    </section>

    {products.length > 0 && <section className={`shell ${styles.block}`} id="marketplace" aria-labelledby="products-title" data-roadmap="Marketplace">
      <div className={styles.blockHead}>
        <h2 id="products-title">Available in the marketplace</h2>
        <a className={styles.textLink} href={MARKETPLACE_ORIGIN + "/"}>All products <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <div className={products.length === 1 ? styles.productSolo : styles.productGrid}>
        {products.map((product) => <a className={styles.product} href={marketplaceProductUrl(product.slug)} key={product.id}>
          <div className={styles.productImage}>
            {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : null}
          </div>
          <div className={styles.productBody}>
            <span className={styles.productShelf}>{product.shelf}{product.format ? `, ${product.format.toLowerCase()}` : ""}</span>
            <h3>{product.name}</h3>
            <p>{product.summary}</p>
            <span className={styles.productCta}>{product.priceText ? `${product.priceText}. ` : ""}See the product <ArrowRight size={16} aria-hidden="true" /></span>
          </div>
        </a>)}
      </div>
    </section>}

    <section className={`shell ${styles.block}`} id="research" aria-labelledby="research-title" data-roadmap="Research">
      <div className={styles.blockHead}>
        <h2 id="research-title">From the research lab</h2>
        <Link className={styles.textLink} href="/research">All research <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.researchGrid}>
        {research.map((item) => <Link className={styles.research} href={item.href} key={item.href}>
          <div className={styles.researchImage}><img src={item.image + "?v=20260907"} alt="" loading="lazy" /></div>
          <span>{item.field}</span>
          <h3>{item.title}</h3>
        </Link>)}
      </div>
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
