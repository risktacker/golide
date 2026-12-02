import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Footer, Header } from "../shared";
import BlocksGrid from "./blocks-grid";
import { GROUPS, loadBlocks } from "./blocks";
import { GROUP_SEO } from "./seo";
import styles from "./free.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Free 3D Icons and Animated 3D Models for Videos and Websites",
  description: "22 free animated 3D icons and models: laptop, smartphone, robot, padlock, cloud, brain, sales funnel, gauge, iceberg and more. Watch each play live and download free for explainer videos, presentations and websites. GLB included for the 3D icons.",
  keywords: ["free 3D icons", "free 3D models", "animated 3D icons", "3D illustrations", "free GLB models", "3D icons for presentations", "explainer video assets", "three.js models", "3D business icons"],
  alternates: { canonical: "https://marketplace.golidee.com/free" },
  openGraph: { url: "https://marketplace.golidee.com/free", title: "Free 3D Icons and Animated 3D Models for Videos and Websites", images: ["/free/stills/glass-laptop.webp"] },
};

// The free library (moved into the site 2026-12-01 so it has the site header, footer, width and both themes; the
// content engine still exports blocks.json, the kit, the stills and the zip into public/free/).
export default async function FreeLibrary() {
  const blocks = await loadBlocks();
  const data = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Free 3D icons and animated 3D models", url: "https://marketplace.golidee.com/free",
    isAccessibleForFree: true, publisher: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" },
    mainEntity: { "@type": "ItemList", numberOfItems: blocks.length, itemListElement: blocks.map((b, i) => ({
      "@type": "ListItem", position: i + 1, name: b.name, url: `https://marketplace.golidee.com/free/${b.id}` })) },
  };
  return <main className={`neo-site ${styles.wrap}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <section className="inner-hero shell">
      <p className="eyebrow"><span/> Free 3D library</p>
      <h1>Free animated 3D icons and <em>models.</em></h1>
      <p>The 3D icons and models from GOLIDE&apos;s videos: a laptop, smartphone, robot, padlock, cloud, brain, sales funnel, gauge, iceberg and more. Each one plays live in your browser. Download them free for your explainer videos, presentations and websites.</p>
      <div className={styles.actions} style={{ marginTop: 28 }}>
        <a className={styles.download} href="/api/free/download?from=library"><Download size={17} aria-hidden="true"/> Download all {blocks.length} free (.zip)</a>
      </div>
      <p className={styles.hint}>Watching is open to everyone. Downloading needs a free GOLIDE account: sign in once and the kit is yours.</p>
    </section>
    <section className="shell" style={{ paddingBottom: 110 }}>
      {GROUPS.map((g) => <div key={g.key} className={styles.group}>
        <h2>{GROUP_SEO[g.key]?.title || g.title}</h2>
        <p>{GROUP_SEO[g.key]?.lead || g.lead}</p>
        <BlocksGrid blocks={blocks.filter((b) => b.group === g.key)}/>
      </div>)}
      <p className={styles.hint} style={{ marginTop: 40 }}>Free to use in your own work. three.js is MIT licensed (included in the kit). Made by GOLIDE.</p>
    </section>
    <Footer/>
  </main>;
}
