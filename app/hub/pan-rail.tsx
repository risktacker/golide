"use client";

import { type ReactNode, useEffect, useRef } from "react";
import styles from "./hub.module.css";

// Exhibit 3: vertical scroll, lateral travel. The section is exactly as tall as the rail needs (one screen plus the
// rail's overflow), so a short rail is never padded with empty pinning. Phones and reduced motion get a native
// swipeable rail instead (no pin).
export default function PanRail({ id, children }: { id: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = section.current, t = track.current; if (!s || !t) return;
    const pinned = matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
    const measure = () => {
      const over = pinned.matches ? Math.max(0, t.scrollWidth - t.clientWidth) : 0;
      s.style.setProperty("--over", `${over}px`);
      s.dataset.pinned = over > 0 ? "1" : "0";
    };
    const ro = new ResizeObserver(measure); ro.observe(t);
    pinned.addEventListener("change", measure); measure();
    return () => { ro.disconnect(); pinned.removeEventListener("change", measure); };
  }, []);
  return <section ref={section} id={id} data-exhibit="" data-x="pin" className={styles.rail} aria-labelledby={`${id}-title`}>
    <div className={styles.railStage}><div ref={track} className={styles.railTrack}>{children}</div></div>
  </section>;
}
