"use client";

import { useEffect, useRef } from "react";
import { usePlaying } from "../clips/use-playing";

// A product film as a moving picture: plays without sound while it is on screen. `/film-loops/<name>.webp` is the same film as an
// animated image for phones that refuse to start a video (made by the engine's site-media.yml).
export default function FilmLoop({ name, label }: { name: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const moving = usePlaying(video);
  useEffect(() => { if (video.current && window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current.controls = true; }, []);
  return <div style={{ position: "relative" }}>
    <video ref={video} src={`/films/${name}.mp4`} poster={`/films/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />
    {moving && <img src={`/film-loops/${name}.webp`} alt="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: 20, pointerEvents: "none" }} />}
  </div>;
}
