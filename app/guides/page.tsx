import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer, Header } from "../shared";
import Flipbook, { type Leaf } from "../flipbook";
import { TOOLS } from "../ai/data";
import ToolLogo from "../ai/logo";
import { listArticles } from "./articles";
import r from "../read.module.css";
import b from "../biz.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI Tool Guides: Which Tool for Which Job", description: "Practical guides: the best AI tool for a job, head-to-head picks and step-by-step how-tos, with real prices.", alternates: { canonical: "/guides" } };

// The newest guides are the pages of a notepad you turn by scrolling; every older one is in the list under it.
const PAGES = 6;
export default async function Guides() {
  const items = await listArticles().catch(() => []);
  const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const short = (t: string) => t.replace(/\s*\(\d{4}\)/, "").split(":")[0];
  const rest = items.slice(PAGES);
  const leaves: Leaf[] = items.slice(0, PAGES).map((a) => {
    const tools = a.tools.split(",").map((id) => TOOLS.find((t) => t.id === id.trim())).filter((t) => t !== undefined);
    const versus = a.slug.includes("-vs-") && tools.length > 1;
    // a head-to-head shows its two; the order in the title is the order on the page
    const shown = versus ? tools.slice(0, 2).sort((x, y) => a.title.indexOf(x.name) - a.title.indexOf(y.name)) : tools.slice(0, 5);
    return { id: a.slug, name: short(a.title), body: <article className={b.leaf}>
      {shown.length > 0 && <div className={b.logos}>{shown.map((t, i) => <span key={t.id} style={{ display: "contents" }}>{versus && i === 1 && <em>or</em>}<span><ToolLogo tool={t} size="small" />{t.name}</span></span>)}</div>}
      <h2>{short(a.title)}</h2>
      <p>{a.description}</p>
      <Link className={b.btn} href={`/guides/${a.slug}`}>Read the guide <ArrowRight size={17} aria-hidden="true" /></Link>
      <p style={{ fontSize: 13.5 }}>{date(a.published_at)}</p>
    </article> };
  });
  return <main className={`neo-site ${r.page} ${b.page}`}><Header />
    <header className={`shell ${b.head}`} style={{ maxWidth: 1040 }}>
      <h1>Which AI tool, for which job</h1>
      <p>Each guide ends in a pick, with real prices and limits. Scroll to turn the page.</p>
    </header>
    {leaves.length === 0 ? <p className="shell">The first guides are on the way.</p> : <Flipbook leaves={leaves} label="Newest guides" />}
    <div data-book-after>
    {rest.length > 0 && <section className={`shell ${b.sec}`} style={{ maxWidth: 1040 }}><h2>Earlier guides</h2>
      <ul className={r.index}>{rest.map((a) => <li key={a.slug}><Link className={r.row} href={`/guides/${a.slug}`}>
        <span className={r.rowDate}>{date(a.published_at)}</span><span className={r.rowTitle}>{a.title}</span></Link></li>)}</ul></section>}
    <div style={{ height: 90 }} />
    <Footer /></div></main>;
}
