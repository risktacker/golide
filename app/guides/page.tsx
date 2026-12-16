import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { listArticles } from "./articles";
import r from "../read.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI Tool Guides: Which Tool for Which Job", description: "Practical guides: the best AI tool for a job, head-to-head picks and step-by-step how-tos, with real prices.", alternates: { canonical: "/guides" } };

export default async function Guides() {
  const items = await listArticles().catch(() => []);
  const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return <main className={`neo-site ${r.page}`}><Header />
    <header className={r.head}>
      <p className={r.eyebrow}>Guides</p>
      <h1 className={r.title}>Which AI tool, for which job.</h1>
      <p className={r.lede}>Real prices. Real limits. A new guide most days.</p>
    </header>
    <div className={r.sheet}>
      {items.length === 0 ? <p className={r.prose}>The first guides are on the way.</p> :
        <ul className={r.index}>{items.map((a) => <li key={a.slug}>
          <Link className={r.row} href={`/guides/${a.slug}`}>
            <span className={r.rowDate}>{date(a.published_at)}</span>
            <span><span className={r.rowTitle}>{a.title}</span><span className={r.rowDesc}>{a.description}</span></span>
          </Link>
        </li>)}</ul>}
    </div>
    <Footer /></main>;
}
