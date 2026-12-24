"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./clips.module.css";

// A clip that plays without sound while it is on screen and stops when it is not; one tap gives it sound (and takes it from the
// others). Nothing is downloaded before it is near the screen.
export default function ClipPlayer({ id, title }: { id: string; title: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  useEffect(() => {
    const v = video.current; if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !still) v.play().catch(() => {}); else { v.pause(); } }, { threshold: 0.45 });
    seen.observe(v);
    const hush = (e: Event) => { if ((e as CustomEvent).detail !== id) { v.muted = true; setSound(false); } };
    window.addEventListener("clip-sound", hush);
    return () => { seen.disconnect(); window.removeEventListener("clip-sound", hush); };
  }, [id]);
  const tap = () => {
    const v = video.current; if (!v) return;
    const on = !sound; v.muted = !on; setSound(on);
    if (on) { window.dispatchEvent(new CustomEvent("clip-sound", { detail: id })); v.currentTime = 0; }
    v.play().catch(() => {});
  };
  return <button type="button" className={s.clip} onClick={tap} aria-label={`${title}. ${sound ? "Turn the sound off" : "Play with sound"}`}>
    <video ref={video} src={`/clips/${id}.mp4`} poster={`/clips/${id}.webp`} muted loop playsInline preload="none" />
    <span className={s.sound}>{sound ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}</span>
  </button>;
}
