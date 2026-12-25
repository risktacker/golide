"use client";

import { useEffect, useState, type RefObject } from "react";

// Every clip and film on the site moves by itself while it is on screen (owner 2026-12-25). A phone in Low Power Mode refuses to
// start any video, even without sound, so the page then shows the same moving picture as an animated image (`moving`), and the first
// real tap anywhere starts the video itself. The file is asked for a little before it is reached, so it does not start late.
export function usePlaying(video: RefObject<HTMLVideoElement | null>, share = 0.4): boolean {
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    const v = video.current; if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // React leaves the muted attribute out of the page it sends; a phone then takes the video for one with sound and blocks it
    v.muted = true; v.defaultMuted = true; v.setAttribute("muted", "");
    let on = false;
    const start = () => {
      v.play().then(() => setMoving(false), (e: DOMException) => { if (e?.name === "NotAllowedError") setMoving(true); });
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = "auto"; near.disconnect(); } }, { rootMargin: "700px 0px" });
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); else v.pause(); }, { threshold: share });
    const touched = () => { if (on && v.paused) start(); };
    const playing = () => setMoving(false);
    const back = () => { if (!document.hidden) touched(); };
    near.observe(v); seen.observe(v);
    v.addEventListener("playing", playing);
    window.addEventListener("click", touched); window.addEventListener("touchend", touched, { passive: true });
    document.addEventListener("visibilitychange", back);
    return () => {
      near.disconnect(); seen.disconnect(); v.removeEventListener("playing", playing);
      window.removeEventListener("click", touched); window.removeEventListener("touchend", touched);
      document.removeEventListener("visibilitychange", back);
    };
  }, [video, share]);
  return moving;
}
