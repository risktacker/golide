import { newTab } from "./new-tab";
import { env } from "cloudflare:workers";
import { ArrowUpRight, ChevronDown, Play, Zap } from "lucide-react";
import styles from "./studio-showcase.module.css";

// The public face of GOLIDE Studio (owner 2026-12-09, after Futurepedia's "Learn from AI experts"): what the engine
// makes, live from the channel. The newest long videos come from YouTube's own feed (no key, no numbers we made up),
// and the course lists its parts, the published ones linked, the rest with their dates.
const CHANNEL_ID = "UCqaXVBSBz7iQsRHOupKt-3w";
const CHANNEL_URL = "https://www.youtube.com/@esiahexplains";

type Video = { id: string; title: string; published: string; short?: boolean };

// The courses, each with its parts in published order (titles as on YouTube, dates in Lusaka time). A new course is
// one more entry here; the page shows each as a card that opens to its lessons.
const COURSES: { name: string; text: string; kit?: string; parts: { n: number; title: string; date: string }[] }[] = [{
  name: "Claude Code Tutorial for Beginners (Full Course)",
  // The paid companion (CLAUDE.md files, skills, lesson prompts): its Whop page once it is listed; empty hides the button.
  kit: "https://whop.com/easy-with-golide/claude-code-starter-kit-9d/",
  text: "Six short lessons, from installing Claude Code to publishing your own website. No coding experience needed.",
  parts: [
    { n: 1, title: "Claude Code Tutorial for Beginners: How to Install and Use It", date: "Sat 5 Dec" },
    { n: 2, title: "How to Build Your First App With Claude Code, No Coding Needed", date: "Tue 8 Dec" },
    { n: 3, title: "CLAUDE.md Explained: Make Claude Code Remember Your Rules", date: "Thu 10 Dec" },
    { n: 4, title: "Claude Code Skills and Subagents Explained for Beginners", date: "Sat 12 Dec" },
    { n: 5, title: "Claude Code MCP Tutorial: Connect GitHub, Notion and More", date: "Tue 15 Dec" },
    { n: 6, title: "Build and Publish a Website With Claude Code for Free", date: "Thu 17 Dec" },
  ],
}];

const unescape = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 6).join(" ");

// The channel's videos as Studio records them every day (YouTube's own feed refuses requests from our servers).
export async function studioVideos(): Promise<Video[]> {
  try {
    const url = "https://studio.golidee.com/api/public/videos?v=2";
    const studio = (env as unknown as { STUDIO?: { fetch: (u: string) => Promise<Response> } }).STUDIO;
    const res = studio ? await studio.fetch(url) : await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as { videos?: Video[] };
    return (data.videos || []).filter((v) => v.id && v.title);
  } catch {
    return [];
  }
}

async function latestVideos(): Promise<Video[]> {
  const fromStudio = await studioVideos();
  if (fromStudio.length) return fromStudio;
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
      { cf: { cacheTtl: 600, cacheEverything: true }, headers: { "user-agent": "Mozilla/5.0 (compatible; GOLIDE)" } } as RequestInit);
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
      const e = m[1];
      const link = (e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || "";
      return {
        id: (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1] || "",
        title: unescape((e.match(/<title>([^<]+)<\/title>/) || [])[1] || ""),
        published: (e.match(/<published>([^<]+)<\/published>/) || [])[1] || "",
        short: link.includes("/shorts/"),
      };
    }).filter((v) => v.id && !v.short);
  } catch {
    return [];
  }
}

export default async function StudioShowcase() {
  const videos = await latestVideos();
  const latest = videos.slice(0, 4);
  const byKey = new Map(videos.map((v) => [key(v.title), v]));
  // a part is found by its title, else by "(Part N)" in a Claude Code video's title (titles get tweaked on upload)
  const byPart = new Map<number, (typeof videos)[number]>();
  for (const v of videos) {
    const m = /\(part (\d+)\)|^part (\d+)\b/i.exec(v.title);
    const n = Number(m?.[1] || m?.[2]);
    if (m && /claude/i.test(v.title) && !byPart.has(n)) byPart.set(n, v);
  }
  const courses = COURSES.map((c) => ({ ...c, parts: c.parts.map((p, i) => ({ ...p, video: byKey.get(key(p.title)) ?? byPart.get(i + 1) })) }));

  return <section className={`shell ${styles.wrap}`} id="studio" aria-labelledby="studio-title" data-roadmap="Studio">
    <div className={styles.intro}>
      <h2 id="studio-title">Learn AI tools the simple way</h2>
      <p>Studio is our content engine. Every week it turns what is new in AI into short, clear lessons on our YouTube channel.</p>
    </div>

    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <h3>From the Studio <Zap size={20} aria-hidden="true" /></h3>
        <span style={{ display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
          <a className={styles.go} href="/studio-work" {...newTab("/studio-work")}>View Studio <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className={styles.go} href={CHANNEL_URL} target="_blank" rel="noopener">Go to channel <ArrowUpRight size={16} aria-hidden="true" /></a>
        </span>
      </div>
      <div className={styles.split}>
        <div className={styles.who}>
          <img className={styles.avatar} src="/studio/goli.webp" alt="Goli, the GOLIDE Studio host" width={96} height={96} loading="lazy" />
          <div>
            <strong>Esiah Explains</strong>
            <span>AI tools and Claude, explained simply</span>
          </div>
          <p>Practical lessons for people who want AI to do real work, made and hosted by Goli in the GOLIDE Studio.</p>
          <ul>
            <li><Zap size={16} aria-hidden="true" />New lessons every week</li>
            <li><Zap size={16} aria-hidden="true" />Step-by-step tutorials with every command on screen</li>
            <li><Zap size={16} aria-hidden="true" />The 3D icons from the videos, free on this site</li>
          </ul>
        </div>
        <div>
          <span className={styles.label}>Latest videos</span>
          {latest.length ? <ul className={styles.videos}>
            {latest.map((v) => <li key={v.id}>
              <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">
                <span className={styles.thumb}><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" /><Play size={22} aria-hidden="true" /></span>
                <span className={styles.vtitle}>{v.title}</span>
                <span className={styles.watch}>Watch on YouTube <ArrowUpRight size={14} aria-hidden="true" /></span>
              </a>
            </li>)}
          </ul> : <a className={styles.go} href={CHANNEL_URL} target="_blank" rel="noopener">Watch the latest videos on YouTube <ArrowUpRight size={16} aria-hidden="true" /></a>}
        </div>
      </div>
    </div>

    <div className={styles.panel} id="courses">
      <div className={styles.panelHead}>
        <h3>Free courses</h3>
        <a className={styles.go} href={`${CHANNEL_URL}/playlists`} target="_blank" rel="noopener">All courses <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
      <div className={styles.courses}>
        {courses.map((c) => {
          const out = c.parts.filter((p) => p.video);
          const cover = out[0]?.video?.id;
          return <details data-glow key={c.name} className={styles.courseCard}>
            <summary>
              <span className={styles.cover}>{cover ? <img src={`https://i.ytimg.com/vi/${cover}/hqdefault.jpg`} alt="" loading="lazy" /> : <b>{c.parts.length}</b>}</span>
              <span className={styles.cbody}>
                <strong className={styles.cname}>{c.name}</strong>
                <span className={styles.cmeta}>{c.parts.length} lessons · {out.length} out now</span>
                <span className={styles.ctext}>{c.text}</span>
                <span className={styles.toggle}>Lessons <ChevronDown size={16} aria-hidden="true" /></span>
              </span>
            </summary>
            {c.kit && <a className={styles.go} style={{ margin: "0 14px 12px" }} href={c.kit} target="_blank" rel="noopener">Get the Starter Kit <ArrowUpRight size={16} aria-hidden="true" /></a>}
            <ol className={styles.parts}>
              {c.parts.map((p) => <li key={p.n} className={p.video ? styles.out : styles.soon}>
                {p.video
                  ? <a href={`https://www.youtube.com/watch?v=${p.video.id}`} target="_blank" rel="noopener">
                      <span className={styles.pthumb}><img src={`https://i.ytimg.com/vi/${p.video.id}/mqdefault.jpg`} alt="" loading="lazy" /></span>
                      <span className={styles.ptext}><em>Part {p.n}</em>{p.title}</span>
                      <span className={styles.watch}>Watch <ArrowUpRight size={14} aria-hidden="true" /></span>
                    </a>
                  : <div>
                      <span className={styles.pthumb} aria-hidden="true"><b>{p.n}</b></span>
                      <span className={styles.ptext}><em>Part {p.n}</em>{p.title}</span>
                      <span className={styles.when}>{p.date}</span>
                    </div>}
              </li>)}
            </ol>
          </details>;
        })}
      </div>
    </div>
  </section>;
}
