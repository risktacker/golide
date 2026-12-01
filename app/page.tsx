import Link from "next/link";
import type { Metadata } from "next";
import { Footer, Header } from "./shared";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import { marketplaceProductUrl, MARKETPLACE_ORIGIN } from "./ventures/market-systems/market-links";
import styles from "./hub/hub.module.css";
import HubDriver from "./hub/hub-driver";
import HubMark, { type MarkExhibit } from "./hub/hub-mark";
import BlocksPeak from "./hub/blocks-peak";
import PanRail from "./hub/pan-rail";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  // A page-level openGraph object replaces the layout's whole openGraph, so the image must be repeated here.
  openGraph: { type: "website", siteName: "GOLIDE", url: "/", title: "Digital Products, Software & Practical Tools | GOLIDE", description: "Digital products, practical tools, free 3D blocks, software in development and research, from GOLIDE in Lusaka, Zambia.", images: [{ url: "/og.webp", width: 1200, height: 630, alt: "GOLIDE" }] },
};

// golidee.com front page, rebuilt 2026-12-01 with the scroll-craft method (brief: scrollcraft-work/builds/golide-hub).
// A gallery: every part of GOLIDE is an exhibit with the same plain label (what it is, its status, where to get it),
// and the GOLIDE mark is the index, its points lighting as the visitor passes each exhibit.
const FREE_BLOCKS = 22;

// The hero's points of light: the eleven points of the GOLIDE mark start scattered through depth and gather into the
// G as the visitor scrolls. Scatter positions are fixed (no randomness between renders).
const G = Array.from({ length: 11 }, (_, i) => {
  const a = ((-40 + i * 29) * Math.PI) / 180;
  return { x: 32 + 22 * Math.cos(a), y: 32 + 22 * Math.sin(a), r: 1.6 + i * 0.22 };
});
const SCATTER = [[-38, 8, 1.9], [120, -10, .7], [-12, 96, 1.5], [104, 88, .8], [10, -30, 1.2], [140, 46, 2.3], [-30, 52, .6], [70, 120, 1.7], [46, -42, .9], [-50, 120, 1.3], [130, 4, 1.1]];
const DUST = [[4, 12], [18, 70], [26, 30], [38, 88], [52, 8], [61, 64], [72, 22], [80, 82], [88, 44], [94, 10], [12, 46], [46, 52], [67, 94], [33, 6]];

export default async function Home() {
  const products = (await listPublishedProducts())
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder || b.createdAt - a.createdAt);

  const exhibits: MarkExhibit[] = [
    { id: "who", name: "GOLIDE", points: [0, 1] },
    { id: "blocks", name: "Free 3D blocks", points: [2, 3] },
    ...(products.length ? [{ id: "marketplace", name: "Marketplace", points: [4, 5] }] : []),
    { id: "software", name: "Software and Studio", points: products.length ? [6, 7] : [4, 5, 6, 7] },
    { id: "research", name: "Research", points: [8] },
    { id: "founder", name: "Founder", points: [9] },
    { id: "work", name: "Work with us", points: [10] },
  ];

  return <main className={styles.hub}>
    <HubDriver/>
    <Header/>
    <HubMark exhibits={exhibits}/>

    {/* 1. Who GOLIDE is: scattered points of light gather into the mark */}
    <section id="who" data-exhibit="" data-x="pin" data-hero="" className={styles.hero} aria-labelledby="who-title">
      <div className={styles.heroStage}>
        <div className={styles.heroCopy}>
          <h1 id="who-title">Tools, products and research, made in Lusaka.</h1>
          <p>GOLIDE is a small studio. Some of what we make is free, some is for sale and some is still being built.</p>
          <div className={styles.heroActions}>
            <a className={styles.primary} href="#blocks">Get the free blocks</a>
            <a className={styles.quiet} href={MARKETPLACE_ORIGIN + "/"}>Browse the marketplace</a>
          </div>
        </div>
        <div className={styles.field} aria-hidden="true">
          <div className={styles.planeFar}>{DUST.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%` }}/>)}</div>
          <div className={styles.planeMark}>
            <span className={styles.halo}/>
            {G.map((g, i) => <i key={i} className={styles.gPoint} style={{
              "--tx": g.x / 64, "--ty": g.y / 64, "--sx": SCATTER[i][0] / 100, "--sy": SCATTER[i][1] / 100, "--z": SCATTER[i][2], "--r": g.r / 64,
            } as React.CSSProperties}/>)}
            <i className={`${styles.gPoint} ${styles.gInner}`} style={{ "--tx": 36 / 64, "--ty": .5, "--sx": .62, "--sy": 1.3, "--z": 1.4, "--r": 2.2 / 64 } as React.CSSProperties}/>
            <i className={`${styles.gPoint} ${styles.gGold}`} style={{ "--tx": 44 / 64, "--ty": .5, "--sx": 1.18, "--sy": -.2, "--z": 2.6, "--r": 3.6 / 64 } as React.CSSProperties}/>
          </div>
          <div className={styles.planeNear}><i/><i/><i/></div>
        </div>
      </div>
    </section>

    {/* 2. The peak */}
    <BlocksPeak total={FREE_BLOCKS}/>

    {/* 3. Marketplace: products travel sideways, each with the same label */}
    {products.length > 0 && <PanRail id="marketplace">
      <div className={styles.railIntro}>
        <h2 id="marketplace-title">Marketplace</h2>
        <p>Digital products you can buy and use today: toolkits, templates, books and systems for your career, business and daily work.</p>
        <p className={styles.status}><span className={styles.dotLive}/>Open now</p>
      </div>
      {products.map((product) => <a className={styles.product} href={marketplaceProductUrl(product.slug)} key={product.id}>
        <span className={styles.cover}>{product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy"/> : null}</span>
        <span className={styles.productLabel}>
          <strong>{product.name}</strong>
          <span>{[product.shelf, product.format].filter(Boolean).join(", ")}</span>
          <span className={styles.price}>{product.priceText || product.bookPriceText || "See the product"}</span>
        </span>
      </a>)}
      <a className={styles.railEnd} href={MARKETPLACE_ORIGIN + "/"}>Browse the marketplace</a>
    </PanRail>}

    {/* 4. Software and Studio: uncovered by a wipe, status said plainly */}
    <section id="software" data-exhibit="" className={styles.software} aria-labelledby="software-title">
      <h2 id="software-title">Software and Studio</h2>
      <div className={styles.softGrid}>
        <article data-x="enter" className={`${styles.exhibit} ${styles.softMain}`}>
          <div className={styles.wipe}><img src="/syla-card.webp" alt="SYLA workspace" loading="lazy"/></div>
          <dl className={styles.plate}>
            <dt>SYLA</dt>
            <dd>An AI workspace that turns raw files into charts, forecasts and decisions.</dd>
            <dd className={styles.status}><span className={styles.dotWait}/>In development</dd>
          </dl>
        </article>
        <article data-x="enter" className={styles.exhibit}>
          <div className={styles.wipe}><img className={`${styles.fit} ${styles.onDark}`} src="/free/stills/metaphor-gauge.webp" alt="" loading="lazy"/><img className={`${styles.fit} ${styles.onLight}`} src="/free/stills/metaphor-gauge-clear.webp" alt="" loading="lazy"/></div>
          <dl className={styles.plate}>
            <dt>Market Systems</dt>
            <dd>Risk and execution tools for traders.</dd>
            <dd className={styles.status}><span className={styles.dotWait}/>In development</dd>
          </dl>
        </article>
        <article data-x="enter" className={styles.exhibit}>
          <div className={styles.wipe}><img className={`${styles.fit} ${styles.onDark}`} src="/free/stills/glass-server.webp" alt="" loading="lazy"/><img className={`${styles.fit} ${styles.onLight}`} src="/free/stills/glass-server-clear.webp" alt="" loading="lazy"/></div>
          <dl className={styles.plate}>
            <dt>Studio</dt>
            <dd>Our content engine. It plans, records, edits and publishes video and posts from one place. The blocks above come from it.</dd>
            <dd className={styles.status}><span className={styles.dotWait}/>Private for now</dd>
          </dl>
        </article>
      </div>
    </section>

    {/* 5. Research: information, compressed */}
    <section id="research" data-exhibit="" data-x="enter" className={styles.research} aria-labelledby="research-title">
      <div className={styles.researchHead}>
        <h2 id="research-title">Research</h2>
        <Link className={styles.quiet} href="/research">All research</Link>
      </div>
      <div className={styles.researchRow}>
        {[
          { title: "Malaria facility intelligence", field: "Public health data", image: "/dhis2-card.webp", href: "/projects/malaria" },
          { title: "Tinospora phylogenetics", field: "Computational biology", image: "/tinospora.webp", href: "/projects/tinospora" },
          { title: "Child mortality patterns", field: "Global health", image: "/unicef.webp", href: "/projects/child-mortality" },
        ].map((item) => <Link className={styles.study} href={item.href} key={item.href}>
          <img src={item.image + "?v=20260907"} alt="" loading="lazy"/>
          <strong>{item.title}</strong>
          <span>{item.field}. Case study.</span>
        </Link>)}
      </div>
    </section>

    {/* 6. Founder: one photograph, one line to the visitor */}
    <section id="founder" data-exhibit="" data-x="enter" className={styles.founder} aria-labelledby="founder-title">
      <div className={styles.founderPhoto}><img src="/founder/profile-suit-standing.webp?v=20260907-wide" alt="Esiah Kapinga, founder of GOLIDE" loading="lazy"/></div>
      <div className={styles.founderCopy}>
        <h2 id="founder-title">When you write to GOLIDE, you are writing to Esiah.</h2>
        <p>Esiah Kapinga started GOLIDE. He is a microbiologist and software developer who connects science, data and software into tools people can actually use.</p>
        <Link className={styles.quiet} href="/founder">Read the founder story</Link>
      </div>
    </section>

    {/* 7. The close: an inquiry plate, set like every other label; the gold point lights here */}
    <section id="work" data-exhibit="" className={styles.close} aria-labelledby="work-title">
      <dl className={styles.closePlate}>
        <dt id="work-title">Work with us</dt>
        <dd>Automations, dashboards and custom tools, built for what you are trying to get done.</dd>
        <dd className={styles.status}><span className={styles.dotLive}/>Taking requests</dd>
      </dl>
      <a className={styles.primary} href="mailto:hello@golidee.com?subject=Working%20with%20GOLIDE">Email hello@golidee.com</a>
    </section>

    <Footer/>
  </main>;
}
