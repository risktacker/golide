import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { Footer, Header } from "../../shared";
import { KIND, loadBlocks } from "../blocks";
import BlockStage from "./block-stage";
import styles from "../free.module.css";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ id?: string | string[] }> };
const pick = async (params: Props["searchParams"]) => { const v = (await params).id; return (Array.isArray(v) ? v[0] : v) || "glass-laptop"; };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const blocks = await loadBlocks(); const id = await pick(searchParams);
  const b = blocks.find((x) => x.id === id) || blocks[0];
  return { title: `${b.name}: free 3D block | GOLIDE`, description: b.use, openGraph: { images: [`/free/stills/${b.id}.webp`] } };
}

export default async function BlockPage({ searchParams }: Props) {
  const blocks = await loadBlocks(); const id = await pick(searchParams);
  const b = blocks.find((x) => x.id === id) || blocks[0];
  const code = `<script type="importmap">{"imports":{"three":"./three.module.js"}}</script>
<canvas id="c" width="1000" height="1000"></canvas><svg id="o"></svg>
<script type="module">
import { play } from './player.js';
const block = ${JSON.stringify(b)};
play(document.getElementById('c'), block, { base: './', overlay: document.getElementById('o') });
</script>`;
  return <main className={`neo-site ${styles.wrap}`}>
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
        </div>
      </div>
    </section>
    <Footer/>
  </main>;
}
