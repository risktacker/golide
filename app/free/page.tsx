import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Footer, Header } from "../shared";
import BlocksGrid from "./blocks-grid";
import { GROUPS, loadBlocks } from "./blocks";
import { GROUP_SEO } from "./seo";
import styles from "./free.module.css";
import BlockStage from "./[id]/block-stage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Free 3D Icons and Animated 3D Models for Videos and Websites",
  description: "22 free animated 3D icons and models: laptop, smartphone, robot, padlock, cloud, brain, sales funnel, gauge, iceberg and more. Watch each play live and download free for explainer videos, presentations and websites. GLB included for the 3D icons.",
  keywords: ["free 3D icons", "free 3D models", "animated 3D icons", "3D illustrations", "free GLB models", "3D icons for presentations", "explainer video assets", "three.js models", "3D business icons"],
  alternates: { canonical: "https://golidee.com/free" },
  openGraph: { url: "https://golidee.com/free", title: "Free 3D Icons and Animated 3D Models for Videos and Websites", images: ["/free/stills/glass-laptop.webp"] },
};

// The free library (moved into the site 2026-12-01 so it has the site header, footer, width and both themes; the
// content engine still exports blocks.json, the kit, the stills and the zip into public/free/).
export default async function FreeLibrary() {
  const blocks = await loadBlocks();
  const data = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Free 3D icons and animated 3D models", url: "https://golidee.com/free",
    isAccessibleForFree: true, publisher: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" },
    mainEntity: { "@type": "ItemList", numberOfItems: blocks.length, itemListElement: blocks.map((b, i) => ({
      "@type": "ListItem", position: i + 1, name: b.name, url: `https://golidee.com/free/${b.id}` })) },
  };
  return <main className={`neo-site ${styles.wrap}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    {/* Hero (2026-12-02): plain bold heading in the body font, no italic or gold word, no dash label; the real product
        playing live beside it. */}
    <section className={`shell ${styles.hero}`}>
      <div className={styles.heroCopy}>
        <p className={styles.heroLabel}>Free 3D library</p>
        <h1>Free animated 3D icons and models</h1>
        <p className={styles.heroLead}>The 3D icons from GOLIDE&apos;s videos: a laptop, smartphone, robot, padlock, cloud, brain, sales funnel, gauge, iceberg and more. Watch each one play live, then download them free for your explainer videos, presentations and websites.</p>
        <div className={styles.actions}>
          <a className={styles.download} href="/api/free/download?from=library"><Download size={17} aria-hidden="true"/> Download all {blocks.length} free (.zip)</a>
          <a className={styles.more} href="#icons">Browse the icons</a>
        </div>
        <ul className={styles.facts}>
          <li><b>{blocks.length}</b> icons and models</li>
          <li><b>Live</b> in your browser</li>
          <li><b>GLB</b> files for {blocks.filter((b) => b.group === "hero").length} icons</li>
        </ul>
        <p className={styles.hint}>Watching is open to everyone. Downloading needs a free GOLIDE account. Free to use: please credit GOLIDE (golidee.com).</p>
      </div>
      <BlockStage id="glass-laptop" name="Animated 3D laptop model in clear glass"/>
    </section>
    <section className="shell" id="icons" style={{ paddingBottom: 110 }}>
      {GROUPS.map((g) => <div key={g.key} className={styles.group}>
        <h2>{GROUP_SEO[g.key]?.title || g.title}</h2>
        <p>{GROUP_SEO[g.key]?.lead || g.lead}</p>
        <BlocksGrid blocks={blocks.filter((b) => b.group === g.key)}/>
      </div>)}
      <p className={styles.hint} style={{ marginTop: 40 }}>Free to use in your own videos, presentations and websites. Please credit GOLIDE (golidee.com). three.js is MIT licensed (included in the kit).</p>
    </section>
    <Footer/>
  </main>;
}
