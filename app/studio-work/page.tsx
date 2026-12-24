import type { Metadata } from "next";
import { ArrowUpRight, Mail, Play } from "lucide-react";
import { Footer, Header } from "../shared";
import { studioVideos } from "../studio-showcase";
import styles from "./work.module.css";

// Public showcase of what GOLIDE Studio makes (owner 2026-12-12): channel videos, Shorts, GoClip and thumbnails, each
// ending in "have this done for you". Not the admin Studio; work only, live from the channel feed where it can be.
const FIVERR = "https://www.fiverr.com/esiahkapinga";
const CHANNEL = "https://www.youtube.com/@esiahexplains";
const MAIL = (s: string) => `mailto:hello@golidee.com?subject=${encodeURIComponent(s)}`;
const TITLE = "GOLIDE Studio Work: Explainer Videos, Shorts and Thumbnails";
const DESCRIPTION = "Explainer videos, YouTube Shorts, clips cut from long videos and 3D thumbnails, all made in GOLIDE Studio. See the work and have it done for your product or channel.";

export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, alternates: { canonical: "/studio-work" },
  openGraph: { url: "/studio-work", title: `${TITLE} | GOLIDE`, description: DESCRIPTION, images: ["/studio-work/gig1-1-cover.webp"] },
};

const SERVICES = [
  { id: "explainers", title: "Explainer video", price: "Price on request", text: "A 60-second video that explains your AI tool or SaaS: your real screens, 3D motion and a presenter." },
  { id: "shorts", title: "Shorts from your long video", price: "From $15", text: "Your podcast or long video cut into vertical Shorts with a hook, word-by-word captions and clean framing." },
  { id: "thumbnails", title: "YouTube thumbnails", price: "From $10", text: "Thumbnails with a 3D character, the real logos of the tools in your video and one clear headline." },
];

function Cta({ subject }: { subject: string }) {
  return <div className={styles.cta}>
    <a className={styles.primary} href={MAIL(subject)}><Mail size={17} aria-hidden="true" /> Have this done for you</a>
    <a className={styles.secondary} href={FIVERR} target="_blank" rel="noopener">Order on Fiverr <ArrowUpRight size={15} aria-hidden="true" /></a>
  </div>;
}

export default async function StudioWorkPage() {
  const videos = await studioVideos();
  const long = videos.filter((v) => !v.short).slice(0, 6);
  const shorts = videos.filter((v) => v.short).slice(0, 4);
  const thumbs = long.slice(0, 6);

  return <main className="neo-site">
    <Header />
    <section className={`shell ${styles.hero}`}>
      <p className={styles.kicker}>GOLIDE Studio</p>
      <h1 className={styles.title}>Videos, Shorts and thumbnails, made for you.</h1>
      <p className={styles.lead}>Everything on this page was made in our Studio for our own channel. Send us your product or your long video and we make the same for you.</p>
      <div className={styles.cta}>
        <a className={styles.primary} href="#order"><Mail size={17} aria-hidden="true" /> See what you can order</a>
        <a className={styles.secondary} href={CHANNEL} target="_blank" rel="noopener">Watch the channel <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <div className={styles.strip}>
        <img src="/studio-work/gig1-1-cover.webp" alt="Explainer video for an AI tool" />
        <img src="/studio-work/gig2-1-cover.webp" alt="Shorts cut from a long video" />
        <img src="/studio-work/gig3-1-start-here.webp" alt="YouTube thumbnail with a 3D character" />
      </div>
    </section>

    <section className={`shell ${styles.block}`} id="explainers">
      <h2>Explainer videos</h2>
      <p className={styles.sub}>Goli, our presenter, explains one thing well: the real product on screen, the hard ideas in 3D, captions and music.</p>
      {long.length ? <ul className={styles.videos}>{long.map((v) => <li key={v.id}>
        <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">
          <span className={styles.thumb}><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" /><Play size={22} aria-hidden="true" /></span>
          <span className={styles.vtitle}>{v.title}</span>
        </a></li>)}</ul>
        : <div className={styles.gallery}>
          <img src="/studio-work/gig1-2-real-screens.webp" alt="Your real product on screen" loading="lazy" />
          <img src="/studio-work/gig1-3-3d-motion.webp" alt="Hard ideas shown in 3D" loading="lazy" />
        </div>}
      <Cta subject="Explainer video for my product" />
    </section>

    <section className={`shell ${styles.block}`} id="shorts">
      <h2>Shorts</h2>
      <p className={styles.sub}>Vertical videos with the same presenter and the same care, 45 to 75 seconds each.</p>
      {shorts.length ? <ul className={styles.phones}>{shorts.map((v) => <li key={v.id}>
        <a href={`https://www.youtube.com/shorts/${v.id}`} target="_blank" rel="noopener">
          <img src={`https://i.ytimg.com/vi/${v.id}/oar2.jpg`} alt={v.title} loading="lazy" />
        </a></li>)}</ul>
        : <a className={styles.secondary} href={`${CHANNEL}/shorts`} target="_blank" rel="noopener">See our Shorts on YouTube <ArrowUpRight size={15} aria-hidden="true" /></a>}
      <Cta subject="Shorts for my channel" />
    </section>

    <section className={`shell ${styles.block}`} id="goclip">
      <h2>GoClip: your long video, cut into Shorts</h2>
      <p className={styles.sub}>Give us one long video. GoClip finds the strongest moments, frames the speaker, adds a short hook and word-by-word captions, and keeps every word inside the frame.</p>
      <div className={styles.clipRow}>
        <video className={styles.clip} src="/studio-work/goclip-tjr.mp4" poster="/studio-work/goclip-tjr.jpg" controls playsInline preload="none" />
        <img className={styles.clip} src="/studio-work/clip-c10-still_1.2.webp" alt="Hook at the start of a clip" loading="lazy" />
        <img className={styles.clip} src="/studio-work/clip-c13-still_1.2.webp" alt="Another clip from the same video" loading="lazy" />
        <img className={styles.clip} src="/studio-work/clip-c10-still_22.webp" alt="Word-by-word captions" loading="lazy" />
      </div>
      <Cta subject="Shorts cut from my long video" />
    </section>

    <section className={`shell ${styles.block}`} id="thumbnails">
      <h2>Thumbnails</h2>
      <p className={styles.sub}>A 3D character, the real logos of the tools in the video and one clear line. These are on our own videos right now.</p>
      <div className={styles.gallery}>
        {thumbs.length ? thumbs.map((v) => <img key={v.id} src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={v.title} loading="lazy" />)
          : ["gig3-1-start-here", "gig3-2-rules", "gig3-3-builds-apps"].map((n) => <img key={n} src={`/studio-work/${n}.webp`} alt="" loading="lazy" />)}
      </div>
      <Cta subject="Thumbnails for my channel" />
    </section>

    <section className={`shell ${styles.block}`} id="order">
      <h2>Have it done for you</h2>
      <div className={styles.grid}>{SERVICES.map((s) => <article data-glow className={styles.card} key={s.id}>
        <h3>{s.title}</h3><p className={styles.price}>{s.price}</p><p>{s.text}</p>
        <a className={styles.primary} href={MAIL(s.title)}><Mail size={16} aria-hidden="true" /> Ask for this</a>
        <a className={styles.link} href={FIVERR} target="_blank" rel="noopener">Or order on Fiverr <ArrowUpRight size={14} aria-hidden="true" /></a>
      </article>)}</div>
    </section>
    <Footer />
  </main>;
}
