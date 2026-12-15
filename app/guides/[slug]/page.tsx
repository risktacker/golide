import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { getArticle, renderBody } from "../articles";
import LeadCapture from "../../lead-capture";
import styles from "../../ai/ai.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug).catch(() => null);
  if (!a) return {};
  return { title: a.title, description: a.description, alternates: { canonical: `/guides/${a.slug}` }, openGraph: { type: "article", url: `/guides/${a.slug}`, title: a.title, description: a.description } };
}

export default async function Guide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug).catch(() => null);
  if (!a) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description,
    datePublished: new Date(a.published_at).toISOString(), dateModified: new Date(a.updated_at).toISOString(),
    author: { "@type": "Person", name: "Esiah Kapinga", url: "https://golidee.com/founder" }, publisher: { "@type": "Organization", name: "GOLIDE", url: "https://golidee.com" } };
  return <main className={`neo-site ${styles.page}`}><Header />
    <article className="shell" style={{ paddingBlock: "40px 100px", maxWidth: 780, lineHeight: 1.65 }}>
      <nav className={styles.crumbs}><Link href="/guides">Guides</Link></nav>
      <h1>{a.title}</h1>
      <p style={{ opacity: .7 }}>By Esiah Kapinga · Updated {new Date(a.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
      <div dangerouslySetInnerHTML={{ __html: renderBody(a.body) }} />
      <LeadCapture source={`guides/${a.slug}`} />
      <p style={{ opacity: .6, fontSize: ".9rem" }}>Some links are affiliate links. <Link href="/affiliate-disclosure">How we earn money</Link>.</p>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer /></main>;
}
