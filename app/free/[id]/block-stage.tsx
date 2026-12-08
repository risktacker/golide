"use client";

import { useEffect, useState } from "react";
import { track } from "../../page-tracker";
import styles from "../free.module.css";

// The block playing live, large. Still first (never blank), the player over it; the still hides once the player runs.
export default function BlockStage({ id, name }: { id: string; name: string }) {
  const [light, setLight] = useState(true);
  const [ready, setReady] = useState("");
  // settings from Make it yours (encoded words, colours, timing; background)
  const [mine, setMine] = useState<{ c: string; bg: string } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setMine((e as CustomEvent).detail);
    window.addEventListener("golide-block-settings", on);
    return () => window.removeEventListener("golide-block-settings", on);
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setLight(html.dataset.theme !== "dark");
    read();
    const mo = new MutationObserver(read); mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  const key = `${id}-${light ? "l" : "d"}-${mine?.c || ""}`;
  const clear = mine ? mine.bg === "none" || (mine.bg === "dark" && light) : light;
  const src = `/free/embed?id=${id}${clear ? "&bg=none" : ""}${mine ? `&c=${mine.c}` : ""}`;
  const live = ready === key;
  return <div className={styles.bigStage}>
    <img className={`${styles.still} ${live ? styles.hidden : ""}`} src={`/free/stills/${id}${light ? "-clear" : ""}.webp`} alt={name}/>
    <iframe key={key} className={`${styles.live} ${live ? styles.liveOn : ""}`} src={src}
      title={`${name}, playing live`} onLoad={() => { setTimeout(() => setReady(key), 350); track("play", { block: id }); }}/>
    {live && <span className={styles.liveTag}>LIVE</span>}
  </div>;
}
