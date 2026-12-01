import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { Footer, Header } from "../../shared";
import { KIND, loadBlocks } from "../blocks";
import BlockStage from "./block-stage";
import { notFound } from "next/navigation";

const ORIGIN = "https://marketplace.golidee.com";
import styles from "../free.module.css";

export const dynamic = "force-dynamic";
// One real page per block (SEO step, 2026-12-01): its own URL, title, description, canonical, preview image and
// structured data, so Google sees 22 pages, not one page with a query string.
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const b = (await loadBlocks()).find((x) => x.id === id);
  if (!b) return { title: "Free 3D block" };
  const title = `${b.name}: free 3D block for videos and web pages`;
  const description = `${b.name}, a free ${(KIND[b.group] || "3D block").toLowerCase()} from GOLIDE's videos. ${b.use} Watch it play live and download it free.`;
  const url = `${ORIGIN}/free/${b.id}`;
  return {
    title, description, alternates: { canonical: url },
    keywords: [b.name, "free 3D block", "free 3D model", "three.js", "animated 3D", "video asset", KIND[b.group] || "3D block", "GOLIDE"],
    openGraph: { type: "website", url, title, description, images: [{ url: `/free/stills/${b.id}.webp`, width: 900, height: 900, alt: b.name }] },
    twitter: { card: "summary_large_image", title, description, images: [`/free/stills/${b.id}.webp`] },
  };
}

export default async function BlockPage({ params }: Props) {
  const { id } = await params;
  const blocks = await loadBlocks();
  const b = blocks.find((x) => x.id === id);
  if (!b) notFound();
  const url = `${ORIGIN}/free/${b.id}`;
  const data = [{
    "@context": "https://schema.org", "@type": "3DModel", name: b.name, description: b.use, url,
    image: `${ORIGIN}/free/stills/${b.id}.webp`, isAccessibleForFree: true, encodingFormat: "model/gltf-binary",
    genre: KIND[b.group] || "3D block", creator: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" },
    isPartOf: { "@type": "CollectionPage", name: "GOLIDE free 3D blocks", url: `${ORIGIN}/free` },
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Marketplace", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Free 3D blocks", item: `${ORIGIN}/free` },
      { "@type": "ListItem", position: 3, name: b.name, item: url },
    ],
  }];
  const others = blocks.filter((x) => x.group === b.group && x.id !== b.id).slice(0, 6);
  const code = `<script type="importmap">{"imports":{"three":"./three.module.js"}}</script>
<canvas id="c" width="1000" height="1000"></canvas><svg id="o"></svg>
<script type="module">
import { play } from './player.js';
const block = ${JSON.stringify(b)};
play(document.getElementById('c'), block, { base: './', overlay: document.getElementById('o') });
</script>`;
  return <main className={`neo-site ${styles.wrap}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <section className="shell" style={{ paddingBlock: "48px 110px" }}>
      <Link className={styles.more} href="/free">Free library</Link>
      <div className={styles.blockCols} style={{ marginTop: 22 }}>
        <BlockStage id={b.id} name={b.name}/>
        <div className={styles.blockInfo}>
          <span className={styles.kind}>{KIND[b.group] || "3D block"}</span>
          <h1>{b.name}</h1>
          <p>{b.use}</p>
          <div className={styles.actions} style={{ marginTop: 18 }}>
            <a className={styles.download} href={`/api/free/download?block=${b.id}&from=block`}><Download size={17} aria-hidden="true"/> Download the 3D kit (.zip)</a>
            <Link className={styles.more} href="/free">More free blocks</Link>
          </div>
          <p className={styles.hint}>Free with a GOLIDE account: sign in once and the kit is yours.</p>
          <h2>Use it</h2>
          <p>Unzip the kit, start any local web server in its folder, then open <code>example.html?id={b.id}</code>. Or in your own page:</p>
          <pre className={styles.code}>{code}</pre>
          {others.length > 0 && <>
            <h2>More {(KIND[b.group] || "blocks").toLowerCase()}s</h2>
            <p>{others.map((o, i) => <span key={o.id}>{i ? " · " : ""}<Link className={styles.more} href={`/free/${o.id}`}>{o.name}</Link></span>)}</p>
          </>}
        </div>
      </div>
    </section>
    <Footer/>
  </main>;
}
