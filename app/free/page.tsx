import type { Metadata } from "next";
import { Download, Film } from "lucide-react";
import { VIDEO_PACK } from "./pack";
import { Footer, Header } from "../shared";
import BlocksGrid from "./blocks-grid";
import { GROUPS, loadBlocks } from "./blocks";
import { GROUP_SEO } from "./seo";
import styles from "./free.module.css";
import BlockStage from "./[id]/block-stage";
import LeadCapture from "../upsell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Free 3D Icons and Animated 3D Models, also as Transparent and Green Screen Video",
  description: "22 animated 3D icons: laptop, smartphone, robot, padlock, cloud, brain, sales funnel, gauge, iceberg and more. Free as three.js web code and GLB models for websites and 3D work. For CapCut, Premiere Pro and DaVinci Resolve, get every icon as a transparent video loop, a green screen MP4 and a PNG for $4.99.",
  keywords: ["free 3D icons", "free 3D models", "animated 3D icons", "3D illustrations", "free GLB models", "three.js models", "3D business icons", ...VIDEO_PACK.searches],
  alternates: { canonical: "https://golidee.com/free" },
  openGraph: { url: "https://golidee.com/free", title: "Free 3D Icons and Animated 3D Models, also as Transparent and Green Screen Video", images: ["/free/stills/hero-robot.webp"] },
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
        <p className={styles.heroLead}>Robot, laptop, padlock, sales funnel, brain and more, playing live. Free for websites, or as video files for your edits.</p>
        <div className={styles.actions}>
          <a className={styles.download} href={VIDEO_PACK.url} target="_blank" rel="noreferrer"><Film size={17} aria-hidden="true"/> {VIDEO_PACK.label}, {VIDEO_PACK.price}</a>
          <a className={styles.pack} href="/api/free/download?from=library"><Download size={17} aria-hidden="true"/> Download all {blocks.length} free (.zip)</a>
          <a className={styles.more} href="#icons">Browse the icons</a>
        </div>
        <ul className={styles.choose}>
          <li><b>Free:</b> web code and 3D models for websites.</li>
          <li><b>{VIDEO_PACK.price} pack:</b> transparent and green screen videos for CapCut, Premiere and DaVinci.</li>
        </ul>
        <ul className={styles.facts}>
          <li><b>{blocks.length}</b> icons and models</li>
          <li><b>Live</b> in your browser</li>
          <li><b>GLB</b> files for {blocks.filter((b) => b.group === "hero").length} icons</li>
        </ul>
        <p className={styles.hint}>Watching is open to everyone. The free kit needs a free GOLIDE account. Free to use: please credit GOLIDE (golidee.com).</p>
      </div>
      <BlockStage id="hero-robot" name="Animated 3D robot icon"/>
    </section>
    <div className="shell" id="get"><LeadCapture source="free" offer="kit"/></div>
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
