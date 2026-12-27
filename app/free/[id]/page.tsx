import { brief } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Download, Film } from "lucide-react";
import { VIDEO_PACK } from "../pack";
import { Footer, Header } from "../../shared";
import { KIND, loadBlocks } from "../blocks";
import { seoFor } from "../seo";
import BlockStage from "./block-stage";
import MakeItYours from "./make-it-yours";
import { notFound } from "next/navigation";

const ORIGIN = "https://golidee.com"; // the one home of the free library (marketplace /free redirects here)
import styles from "../free.module.css";

export const dynamic = "force-dynamic";
// One real page per block (SEO step, 2026-12-01): its own URL, title, description, canonical, preview image and
// structured data, so Google sees 22 pages, not one page with a query string.
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const b = (await loadBlocks()).find((x) => x.id === id);
  if (!b) return { title: "Free 3D block" };
  const seo = seoFor(b.id, b.name, b.use);
  const title = seo.title;
  const description = brief(seo.description);
  const url = `${ORIGIN}/free/${b.id}`;
  return {
    title, description, alternates: { canonical: url },
    keywords: [...seo.keywords, "free 3D icons", "animated 3D", "three.js", ...VIDEO_PACK.searches],
    openGraph: { type: "website", url, title, description, images: [{ url: `/free/stills/${b.id}.webp`, width: 900, height: 900, alt: seo.alt }] },
    twitter: { card: "summary_large_image", title, description, images: [`/free/stills/${b.id}.webp`] },
  };
}

export default async function BlockPage({ params }: Props) {
  const { id } = await params;
  const blocks = await loadBlocks();
  const b = blocks.find((x) => x.id === id);
  if (!b) notFound();
  const url = `${ORIGIN}/free/${b.id}`;
  const seo = seoFor(b.id, b.name, b.use);
  const data = [{
    "@context": "https://schema.org", "@type": "3DModel", name: seo.h1, alternateName: b.name, description: seo.description, url, keywords: seo.keywords.join(", "),
    image: `${ORIGIN}/free/stills/${b.id}.webp`, isAccessibleForFree: true, ...(b.group === "hero" ? { encodingFormat: "model/gltf-binary" } : {}),
    genre: KIND[b.group] || "3D block", creator: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" },
    isPartOf: { "@type": "CollectionPage", name: "Free animated 3D icons and models", url: `${ORIGIN}/free` },
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "GOLIDE", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Free 3D icons and models", item: `${ORIGIN}/free` },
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
      <Link className={styles.more} href="/free">Free 3D icons and models</Link>
      <div className={styles.blockCols} style={{ marginTop: 22 }}>
        <BlockStage id={b.id} name={seo.alt}/>
        <div className={styles.blockInfo}>
          <span className={styles.kind}>{KIND[b.group] || "3D block"}</span>
          <h1>{seo.h1}</h1>
          <p>{seo.description}</p>
          <div className={styles.actions} style={{ marginTop: 18 }}>
            <a className={styles.download} href={VIDEO_PACK.url} target="_blank" rel="noreferrer"><Film size={17} aria-hidden="true"/> As a video loop, {VIDEO_PACK.price}</a>
            <a className={styles.pack} href={`/api/free/download?block=${b.id}&from=block`}><Download size={17} aria-hidden="true"/> Download free (.zip)</a>
            <Link className={styles.more} href="/free">More free 3D icons</Link>
          </div>
          <p className={styles.packNote}>Editing a video? The pack has every icon as a transparent and green screen video.</p>
          <p className={styles.hint}>Free with a GOLIDE account. Free to use: please credit GOLIDE (golidee.com).</p>
          <MakeItYours id={b.id} name={b.name} group={b.group} inputs={b.args?.inputs || {}} colors={b.args?.colors || {}}/>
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
