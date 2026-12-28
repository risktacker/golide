import { env } from "cloudflare:workers";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import styles from "../films.module.css";
import Share from "./share";
import { VIDEOS } from "../films";

// A film's own page (owner 2026-12-23): what a founder opens from our email. Unlisted: reached only by its link, never indexed.
// The 20-second film is a sample (owner 2026-12-27): watch only, no download and no caption, then what they can buy. A full video keeps its download.
// The engine writes films/<name>.json, .mp4 and .jpg to golide-paid, so a new film needs no deploy here.
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ name: string }> };
type Film = { product: string; site?: string; width?: number; height?: number; credit?: string; about?: string; kind?: string; format?: string; seconds?: number };

type Shown = Film & { bytes: number; captions: boolean };
const word = (v = "") => v.replace(/[^\p{L}\p{N}]+/gu, "");
const clock = (n: number) => (n < 60 ? `${n} seconds` : `${Math.floor(n / 60)} min${n % 60 ? ` ${n % 60} s` : ""}`);
const mb = (n: number) => (n / 1048576 < 10 ? (n / 1048576).toFixed(1) : String(Math.round(n / 1048576))) + " MB";
/** The same caption as in Studio (golide-content-engine app/films.js). */
const captionOf = (f: Film) => [`${f.product}${f.about ? `: ${f.about}` : ""}.`, f.site ? new URL(f.site).hostname.replace(/^www\./, "") : "", `#${word(f.product)}${f.kind ? ` #${word(f.kind)}` : ""}`].filter(Boolean).join("\n\n");

async function film(name: string): Promise<Shown | null> {
  if (!/^[a-z0-9-]{1,60}$/.test(name)) return null;
  const bucket = (env as unknown as { PAID?: R2Bucket }).PAID;
  const [saved, video, srt] = await Promise.all([bucket?.get(`films/${name}.json`), bucket?.head(`films/${name}.mp4`), bucket?.head(`films/${name}.srt`)]);
  return saved ? { ...(await saved.json<Film>()), bytes: video?.size || 0, captions: Boolean(srt) } : null;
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
  const own = f.format === "own", full = own || f.format === "full";
  const details: [string, string][] = [["Length", clock(f.seconds || 20)], ["Size", `${f.width || 1920} x ${f.height || 1080}, ${(f.width || 16) >= (f.height || 9) ? "widescreen" : "tall"}, MP4${f.bytes ? `, ${mb(f.bytes)}` : ""}`], ["Sound", full ? "Voice and music" : "Music, no voice"]];
  const mail = `mailto:esiah@golidee.com?subject=${encodeURIComponent(`A video for ${f.product}`)}`;
  return <main className="neo-site">
    <Header />
    <section className={`shell ${styles.film}`}>
      <h1 className={styles.title}>{own ? f.product : full ? `${f.product}, the full video` : `${f.product}, in ${f.seconds || 20} seconds`}</h1>
      <video className={styles.video} style={{ aspectRatio: `${f.width || 16} / ${f.height || 9}`, width: `min(100%, calc(78vh * ${(f.width || 16) / (f.height || 9)}))` }} src={`/films/${name}.mp4`} poster={`/films/${name}.jpg`} controls controlsList={full ? undefined : "nodownload"} playsInline preload="metadata" />
      {own ? <p className={styles.note}>A GOLIDE video, not published yet.</p> : <p className={styles.note}>{full ? "Made by GOLIDE for " : "A sample, with sound and no voice. We made it on our own to show what we do. GOLIDE is not affiliated with "}{site ? <a href={site} target="_blank" rel="noopener">{f.product}</a> : f.product}.{f.credit ? ` ${f.credit}.` : ""}</p>}
      {full ? <Share name={name} caption={captionOf(f)} details={details} captions={f.captions} /> : <div className={styles.ask}>
        <h2>The real video has a voice</h2>
        <p>It explains your product to people who have never heard of it, in your colours, on your own screens. AI voice, music and sound effects included.</p>
        <dl className={styles.prices}>{VIDEOS.map((v) => <div key={v.name}><dt>{v.name}<span>{v.length}</span></dt><dd>${v.priceUsd}</dd></div>)}</dl>
        <p>You pay by card before we start, watch it on a private page and get one round of changes. Then the download opens. If we do not deliver by the day we agree, you get all your money back.</p>
        <a className={styles.primary} href={mail}><Mail size={17} aria-hidden="true" /> Get the video</a>
        <p className={styles.note}>It goes straight to Esiah, the founder, and he answers you himself: <a href={mail}>esiah@golidee.com</a></p>
      </div>}
    </section>
    <Footer />
  </main>;
}
