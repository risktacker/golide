"use client";

import { useEffect, useState } from "react";
import { track } from "../../page-tracker";
import styles from "../free.module.css";

// The block playing live, large. Still first (never blank), the player over it; the still hides once the player runs.
export default function BlockStage({ id, name }: { id: string; name: string }) {
  const [light, setLight] = useState(true);
  const [ready, setReady] = useState("");
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setLight(html.dataset.theme !== "dark");
    read();
    const mo = new MutationObserver(read); mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  const key = `${id}-${light ? "l" : "d"}`;
  const live = ready === key;
  return <div className={styles.bigStage}>
    <img className={`${styles.still} ${live ? styles.hidden : ""}`} src={`/free/stills/${id}${light ? "-clear" : ""}.webp`} alt={name}/>
    <iframe key={key} className={`${styles.live} ${live ? styles.liveOn : ""}`} src={`/free/embed?id=${id}${light ? "&bg=none" : ""}`}
      title={`${name}, playing live`} onLoad={() => { setTimeout(() => setReady(key), 350); track("play", { block: id }); }}/>
    {live && <span className={styles.liveTag}>LIVE</span>}
  </div>;
}
