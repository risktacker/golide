import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Footer, Header } from "../shared";
import BlocksGrid from "./blocks-grid";
import { GROUPS, loadBlocks } from "./blocks";
import styles from "./free.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Free 3D blocks for videos and web pages",
  description: "Free 3D blocks from GOLIDE's videos: glass devices, hero objects and idea metaphors that play live in your browser. Download the kit free for your own videos and web pages.",
  keywords: ["free 3D models", "free 3D blocks", "three.js", "animated 3D objects", "video assets", "explainer video assets", "GOLIDE"],
  alternates: { canonical: "https://marketplace.golidee.com/free" },
  openGraph: { url: "https://marketplace.golidee.com/free", title: "Free 3D blocks for videos and web pages", images: ["/free/stills/glass-laptop.webp"] },
};

// The free library (moved into the site 2026-12-01 so it has the site header, footer, width and both themes; the
// content engine still exports blocks.json, the kit, the stills and the zip into public/free/).
export default async function FreeLibrary() {
  const blocks = await loadBlocks();
  const data = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Free 3D blocks from GOLIDE's videos", url: "https://marketplace.golidee.com/free",
    isAccessibleForFree: true, publisher: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" },
    mainEntity: { "@type": "ItemList", numberOfItems: blocks.length, itemListElement: blocks.map((b, i) => ({
      "@type": "ListItem", position: i + 1, name: b.name, url: `https://marketplace.golidee.com/free/${b.id}` })) },
  };
  return <main className={`neo-site ${styles.wrap}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <section className="inner-hero shell">
      <p className="eyebrow"><span/> Free library</p>
      <h1>The 3D blocks from our <em>videos.</em></h1>
      <p>Every 3D block you see in a GOLIDE video, playing live in your browser. Open one to watch it, or download the whole kit and use it in your own videos and pages.</p>
      <div className={styles.actions} style={{ marginTop: 28 }}>
        <a className={styles.download} href="/api/free/download?from=library"><Download size={17} aria-hidden="true"/> Download all {blocks.length} blocks (.zip)</a>
      </div>
      <p className={styles.hint}>Watching is open to everyone. Downloading needs a free GOLIDE account: sign in once and the kit is yours.</p>
    </section>
    <section className="shell" style={{ paddingBottom: 110 }}>
      {GROUPS.map((g) => <div key={g.key} className={styles.group}>
        <h2>{g.title}</h2>
        <p>{g.lead}</p>
        <BlocksGrid blocks={blocks.filter((b) => b.group === g.key)}/>
      </div>)}
      <p className={styles.hint} style={{ marginTop: 40 }}>Free to use in your own work. three.js is MIT licensed (included in the kit). Made by GOLIDE.</p>
    </section>
    <Footer/>
  </main>;
}
