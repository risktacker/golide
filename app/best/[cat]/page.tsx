import { seo, thisYear } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { PAIRS, TOOLS, WORKFLOWS, pairSlug, partnersFirst, toolLink } from "../../ai/data";
import { partnerIds } from "../../golide-growth";
import { PROFILES, PRICES_CHECKED, startingPrice } from "../../ai/profiles";
import GoclipNote from "../../ai/goclip-note";
import LeadCapture from "../../upsell";
import { HUBS, hubBySlug, inHub } from "../hubs";
import Gate, { memberOnly } from "../../gate";
import { getGolideUser } from "../../golide-auth";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() { return HUBS.map((h) => ({ cat: h.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const { cat } = await params;
  const h = hubBySlug(cat);
  if (!h) return {};
  const names = TOOLS.filter((t) => inHub(t.category, h)).map((t) => t.name).slice(0, 5).join(", ");
  return seo(`${h.title} (${thisYear()}), Prices Compared`, `The best AI tools for ${h.job}: ${names} and more. Real prices, pros, cons and which to pick.`, `/best/${h.slug}`);
}

export default async function Hub({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  const h = hubBySlug(cat);
  if (!h) notFound();
  const partners = await partnerIds();
  const tools = partnersFirst(TOOLS.filter((t) => inHub(t.category, h)), partners);
  const ids = new Set(tools.map((t) => t.id));
  const pairs = PAIRS.filter((p) => ids.has(p[0]) || ids.has(p[1]));
  const flows = WORKFLOWS.filter((w) => w.steps.some((s) => ids.has(s.tool)));
  const member = await getGolideUser(), OPEN = 3; // the first 3 picks are open
  const pick = (t: (typeof tools)[number]) => { const p = PROFILES[t.id]; const from = startingPrice(p); return <li key={t.id}>
          <h2 style={{ margin: "0 0 4px" }}><Link href={`/ai-tools/${t.id}`}>{t.name}</Link>{partners.includes(t.id) && <span className={`${styles.pill} ${styles.gold}`} style={{ marginLeft: 10, verticalAlign: "middle" }}>Partner</span>}</h2>
          <p style={{ margin: "0 0 6px", opacity: .8 }}>{p?.tagline || t.does}{from ? ` · ${p?.pricing.model}, from ${from}` : ""}</p>
          {p && <p style={{ margin: "0 0 6px" }}><b>Best for:</b> {p.pros.slice(0, 2).join("; ")}. <b>Watch out:</b> {p.cons[0]}</p>}
          <a className={styles.btn} href={toolLink(t, `best/${h.slug}`)} target="_blank" rel="sponsored nofollow noopener">Try {t.name}</a>
  </li>; };
  const ld = { "@context": "https://schema.org", "@type": "ItemList", ...memberOnly, name: h.title, itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `https://golidee.com/ai-tools/${t.id}` })) };
  return <main className={`neo-site ${styles.page}`}><Header />
    <article className="shell" style={{ paddingBlock: "40px 100px", maxWidth: 940 }}>
      <nav className={styles.crumbs}><Link href="/ai-tools">AI Tools</Link><span>/</span><span>{h.title}</span></nav>
      <h1>{h.title} in {thisYear()}</h1>
      <p style={{ opacity: .8 }}>The {tools.length} AI tools we would actually use for {h.job}. Prices come from each official pricing page, checked {PRICES_CHECKED}. Every pick lists the limits, not just the features.</p>
      <ol style={{ display: "grid", gap: 22, paddingLeft: 20 }}>
        {tools.slice(0, OPEN).map(pick)}
      </ol>
      {tools.length > OPEN && <Gate back={`/best/${h.slug}`} title={`See the other ${tools.length - OPEN} picks`}><ol start={OPEN + 1} style={{ display: "grid", gap: 22, paddingLeft: 20 }}>{tools.slice(OPEN).map(pick)}</ol></Gate>}
      {h.slug === "ai-video-tools" && <GoclipNote />}
      {pairs.length > 0 && <><h2>Head to head</h2><ul>{pairs.map((p) => <li key={pairSlug(p)}><Link href={`/compare/${pairSlug(p)}`}>{p.map((id) => TOOLS.find((t) => t.id === id)?.name).join(" vs ")}</Link></li>)}</ul></>}
      {flows.length > 0 && <><h2>Workflows that use these tools</h2><ul>{flows.map((w) => <li key={w.slug}><Link href={`/workflows/${w.slug}`}>{w.title}</Link></li>)}</ul></>}
      {member && <LeadCapture source={`best/${h.slug}`} />}
      <p style={{ opacity: .6, fontSize: ".9rem" }}>Some links are affiliate links, and tools marked Partner are listed first. <Link href="/affiliate-disclosure">How we earn money</Link>.</p>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer /></main>;
}
