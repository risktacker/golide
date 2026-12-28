import type { Metadata } from "next";
import { ArrowUpRight, Mail, Play } from "lucide-react";
import { Footer, Header } from "../shared";
import { studioVideos } from "../studio-showcase";
import ClipPlayer from "../clips/clip-player";
import { SOURCE, studio } from "../clips/clips";
import { newTab } from "../new-tab";
import FilmGrid from "../films/film-grid";
import { FILMS, VIDEOS } from "../films/films";
import b from "../biz.module.css";
import s from "./work.module.css";

// Public showcase of what GOLIDE Studio makes (owner 2026-12-12): channel videos, Shorts, GoClip and thumbnails, each
// ending in "have this done for you". Not the admin Studio; work only, live from the channel feed where it can be.
const FIVERR = "https://www.fiverr.com/esiahkapinga";
const CHANNEL = "https://www.youtube.com/@esiahexplains";
const MAIL = (s: string) => `mailto:studio@golidee.com?subject=${encodeURIComponent(s)}`;
const TITLE = "Explainer Videos, Shorts and Thumbnails We Made";
const DESCRIPTION = "Explainer videos, YouTube Shorts, clips cut from long videos and 3D thumbnails, all made in GOLIDE Studio. Have it done for your channel.";

export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, alternates: { canonical: "/studio-work" },
  openGraph: { url: "/studio-work", title: `${TITLE} | GOLIDE`, description: DESCRIPTION, images: ["/studio-work/gig1-1-cover.webp"] },
};

const SERVICES = [
  { id: "explainers", title: "Explainer video", price: VIDEOS.map((v) => `${v.name} $${v.priceUsd}`).join(", "), image: "/studio-work/explainer.webp", text: "Your product explained on your own screens, with an AI voice, music and sound effects. A Short is about 1 minute, a full video up to 5 minutes." },
  { id: "shorts", title: "Shorts from your long video", price: "From $15", image: "/studio-work/shorts.webp", text: "The best moments, cut vertical, with word-by-word captions and motion graphics." },
  { id: "thumbnails", title: "YouTube thumbnails", price: "From $10", image: "/studio-work/gig3-1-start-here.webp", text: "A 3D character, the real logos and one clear headline." },
];

export default async function StudioWorkPage() {
  const videos = (await studioVideos()).map((v) => ({ ...v, title: v.title.replace(/\s*#[^\s#]+/g, "").trim() || v.title }));   // the hashtags are for YouTube
  const long = videos.filter((v) => !v.short), shorts = videos.filter((v) => v.short).slice(0, 5), clips = studio().slice(0, 3);
  const [first, ...more] = long.slice(0, 5);
  const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`, still = (id: string, q = "hqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;

  return <main className={`neo-site ${b.page}`}>
    <Header />
    <header className={`shell ${b.head}`}>
      <h1>What the Studio makes</h1>
      <p>Everything here was made in GOLIDE Studio. Send us your product or your long video and we make the same for you.</p>
      <div className={b.row}><a className={b.btn} href="#order">See what you can order</a><a className={b.ghost} href={CHANNEL} target="_blank" rel="noopener">Our channel <ArrowUpRight size={16} aria-hidden="true" /></a></div>
    </header>

    <section className={`shell ${s.block}`} id="films">
      <h2>Product films, 20-second samples</h2>
      <FilmGrid films={FILMS.slice(0, 4)} />
      <div className={b.row} style={{ marginTop: 28 }}><a className={b.ghost} href="/films">See all the films</a></div>
      <p className={s.credit}>Made on our own to show what we do. GOLIDE is not affiliated with these companies.</p>
    </section>

    <section className={`shell ${s.block}`} id="explainers">
      <h2>Explainer videos</h2>
      {first ? <div className={s.reel}>
        <a data-glow className={s.big} href={watch(first.id)} target="_blank" rel="noopener"><img src={still(first.id, "maxresdefault")} alt="" /><span className={s.play}><Play size={26} aria-hidden="true" /></span><b>{first.title}</b></a>
        <div className={s.side}>{more.map((v) => <a data-glow key={v.id} href={watch(v.id)} target="_blank" rel="noopener"><img src={still(v.id)} alt="" loading="lazy" /><b>{v.title}</b></a>)}</div>
      </div> : <div className={s.reel}><div className={s.big}><img src="/studio-work/gig1-1-cover.webp" alt="Goli beside two real product scenes" /></div></div>}
    </section>

    {shorts.length > 0 && <section className={`shell ${s.block}`} id="shorts">
      <h2>Shorts</h2>
      <div className={s.phones}>{shorts.map((v) => <a data-glow key={v.id} href={`https://www.youtube.com/shorts/${v.id}`} target="_blank" rel="noopener"><img src={still(v.id, "oar2")} alt={v.title} loading="lazy" /></a>)}</div>
    </section>}

    <section className={`shell ${s.block}`} id="goclip">
      <div className={s.goclip}>
        <div className={s.about}>
          <p className={s.word}>Go<span>Clip</span></p>
          <h2>One long video in, edited clips out</h2>
          <p>Our own clipping tool. It found these moments in two long tech reviews, then the Studio gave them its full edit. Tap one for sound.</p>
          <a className={b.btn} href="/goclip" {...newTab("/goclip")}>See GoClip <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <div className={b.window}>
          <div className={b.bar} aria-hidden="true"><i /><i /><i /><span>golidee.com/goclip</span></div>
          <div className={s.trio}>{clips.map((c) => <ClipPlayer key={c.id} id={c.id} title={c.title} />)}</div>
        </div>
      </div>
      <p className={s.credit}>Clips cut from videos by <a href={SOURCE.url} target="_blank" rel="noopener">{SOURCE.name}</a>, who has no part in GOLIDE.</p>
    </section>

    <section className={`shell ${s.block}`} id="order" style={{ paddingBottom: 110 }}>
      <h2>Have it done for you</h2>
      <div className={s.order}>{SERVICES.map((x) => <article data-glow className={s.card} key={x.id}>
        <img src={x.image} alt="" loading="lazy" />
        <div><h3>{x.title}</h3><p className={s.price}>{x.price}</p><p>{x.text}</p>
          <a className={b.btn} href={MAIL(x.title)}><Mail size={16} aria-hidden="true" /> Ask for this</a></div>
      </article>)}</div>
      <p className={`${b.fine} ${b.text}`}>Prefer Fiverr? <a href={FIVERR} target="_blank" rel="noopener">Order there</a>, it is the same Studio.</p>
    </section>
    <Footer />
  </main>;
}
