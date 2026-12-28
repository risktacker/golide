import Link from "next/link";
import { GOCLIP_FREE_MINUTES, offerById } from "../offers";
import styles from "./ai.module.css";

const OPENS = Date.UTC(2026, 11, 31, 22);      // 1 January 2027, 00:00 in Lusaka (the same as `opens` in golide-content-engine worker/goclip-saas.js)

/** Our own tool, named as ours: on the pages about cutting long videos into Shorts. Never in the ranked list. */
export default function GoclipNote() {
  const starter = offerById("goclip-starter"), pro = offerById("goclip-pro");
  return <aside className={styles.section} style={{ marginBottom: 32 }} aria-label="GoClip, made by GOLIDE">
    <article data-glow className={styles.card}>
      <div className={styles.pills}><span className={`${styles.pill} ${styles.gold}`}>Made by us</span></div>
      <h2 style={{ margin: 0 }}><Link href="/goclip">GoClip</Link>: the clips come out already edited</h2>
      <p style={{ margin: 0, opacity: .8 }}>GoClip is our own tool, so it is not ranked with the others. It finds the moments in a long video, cuts them to vertical and edits every clip with captions and motion graphics. A few free spots give {GOCLIP_FREE_MINUTES} minutes once. Starter ${starter?.priceUsd} for 150 minutes of video a month, Pro ${pro?.priceUsd} for 300.{Date.now() < OPENS ? " It opens on 1 January 2027." : ""}</p>
      <div><Link className={styles.btn} href="/goclip">See GoClip</Link></div>
    </article>
  </aside>;
}
