"use client";

import { useEffect, useRef } from "react";

// A product film as a moving picture: plays without sound while it is on screen; nothing is downloaded before that.
export default function FilmLoop({ name, label }: { name: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current; if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.controls = true; return; }
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.4 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  return <video ref={video} src={`/films/${name}.mp4`} poster={`/films/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />;
}
