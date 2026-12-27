"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./clips.module.css";
import { usePlaying } from "./use-playing";

// A clip that plays without sound while it is on screen and stops when it is not; one tap gives it sound (and takes it from the
// others). Nothing is downloaded before it is near the screen. How it starts on every phone: use-playing.ts.
export default function ClipPlayer({ id, title, share = 0.45 }: { id: string; title: string; share?: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const moving = usePlaying(video, share);
  useEffect(() => {
    const v = video.current; if (!v) return;
    const hush = (e: Event) => { if ((e as CustomEvent).detail !== id) { v.muted = true; setSound(false); } };
    window.addEventListener("clip-sound", hush);
    return () => window.removeEventListener("clip-sound", hush);
  }, [id]);
  const tap = () => {
    const v = video.current; if (!v) return;
    const on = !sound; v.muted = !on; setSound(on);
    if (on) { window.dispatchEvent(new CustomEvent("clip-sound", { detail: id })); v.currentTime = 0; }
    v.play().catch(() => {});
  };
  return <button type="button" className={s.clip} onClick={tap} aria-label={`${title}. ${sound ? "Turn the sound off" : "Play with sound"}`}>
    <video ref={video} src={`/clips/${id}.mp4`} poster={`/clips/${id}.webp`} muted loop playsInline preload="none" />
    {moving && <img className={s.moving} src={`/clips/${id}-loop.webp`} alt="" aria-hidden="true" />}
    <span className={s.sound}>{sound ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}</span>
  </button>;
}
