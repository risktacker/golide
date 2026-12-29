import { seo } from "../../seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { getArticle, renderBody } from "../articles";
import Upsell from "../../upsell";
import Gate, { memberOnly } from "../../gate";
import { getGolideUser } from "../../golide-auth";
import r from "../../read.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug).catch(() => null);
  if (!a) return {};
  return seo(a.title, a.description, `/guides/${a.slug}`);
}

export default async function Guide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug).catch(() => null);
  if (!a) notFound();
  // open up to the second heading, the rest with an account
  const html = renderBody(a.body), cut = [...html.matchAll(/<h[23]>/g)][1]?.index ?? -1, member = await getGolideUser();
  const words = a.body.split(/\s+/).length;
  const ld = { "@context": "https://schema.org", "@type": "Article", ...memberOnly, headline: a.title, description: a.description,
    datePublished: new Date(a.published_at).toISOString(), dateModified: new Date(a.updated_at).toISOString(),
    author: { "@type": "Person", name: "Esiah Kapinga", url: "https://golidee.com/founder" }, publisher: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" } };
  return <main className={`neo-site ${r.page}`}><Header />
    <header className={r.head}>
      <p className={r.eyebrow}><Link href="/guides" style={{ color: "inherit", textDecoration: "none" }}>Guides</Link></p>
      <h1 className={r.title}>{a.title}</h1>
      <p className={r.meta}><Link href="/founder">Esiah Kapinga</Link> · {new Date(a.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {Math.max(1, Math.round(words / 220))} min read</p>
    </header>
    <article className={r.sheet}>
      <div className={r.prose} dangerouslySetInnerHTML={{ __html: cut > 0 ? html.slice(0, cut) : html }} />
      {cut > 0 && <Gate back={`/guides/${a.slug}`} title="Read the rest of this guide"><div className={r.prose} dangerouslySetInnerHTML={{ __html: html.slice(cut) }} /></Gate>}
      <p className={r.foot}>Some links are affiliate links. <Link href="/affiliate-disclosure">How we earn</Link>.</p>
    </article>
    {member && <div style={{ width: "min(760px, calc(100% - 32px))", margin: "-60px auto 80px" }}><Upsell source={`guides/${a.slug}`} /></div>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer /></main>;
}
