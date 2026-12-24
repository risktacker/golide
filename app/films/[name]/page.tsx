import { env } from "cloudflare:workers";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import styles from "../films.module.css";

// A film's own page (owner 2026-12-23): what a founder opens from our email. Unlisted: reached only by its link, never indexed.
// The engine writes films/<name>.json, .mp4 and .jpg to golide-paid, so a new film needs no deploy here.
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ name: string }> };
type Film = { product: string; site?: string; width?: number; height?: number; credit?: string };

async function film(name: string): Promise<Film | null> {
  if (!/^[a-z0-9-]{1,60}$/.test(name)) return null;
  const saved = await (env as unknown as { PAID?: R2Bucket }).PAID?.get(`films/${name}.json`);
  return saved ? saved.json<Film>() : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const f = await film(name);
  if (!f) return { title: "Film | GOLIDE", robots: { index: false, follow: false } };
  const title = `A short film about ${f.product}`;
  return { title: { absolute: `${title} | GOLIDE` }, description: `${f.product}, shown in one short film. Made by GOLIDE.`, robots: { index: false, follow: false },
    openGraph: { type: "website", url: `/films/${name}`, title, images: [`/films/${name}.jpg`] } };
}

export default async function FilmPage({ params }: Props) {
  const { name } = await params;
  const f = await film(name);
  if (!f) notFound();
  const site = f.site && /^https:\/\//.test(f.site) ? f.site : null;
  const mail = `mailto:studio@golidee.com?subject=${encodeURIComponent("A film for my product")}`;
  return <main className="neo-site">
    <Header />
    <section className={`shell ${styles.film}`}>
      <h1 className={styles.title}>{f.product}, in one short film</h1>
      <video className={styles.video} style={{ aspectRatio: `${f.width || 16} / ${f.height || 9}`, width: `min(100%, calc(78vh * ${(f.width || 16) / (f.height || 9)}))` }} src={`/films/${name}.mp4`} poster={`/films/${name}.jpg`} controls playsInline preload="metadata" />
      <p className={styles.note}>We made this on our own to show what we do. GOLIDE is not affiliated with {site ? <a href={site} target="_blank" rel="noopener">{f.product}</a> : f.product}.{f.credit ? ` ${f.credit}.` : ""}</p>
      <div className={styles.ask}>
        <h2>Want one for your product?</h2>
        <p>We learn what your product does best and build the film around that, in your colours, with your logo and your screens. The first one is free.</p>
        <a className={styles.primary} href={mail}><Mail size={17} aria-hidden="true" /> Ask for yours</a>
      </div>
    </section>
    <Footer />
  </main>;
}
