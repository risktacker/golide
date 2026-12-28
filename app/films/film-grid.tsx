"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import s from "./films.module.css";

// Covers only until one is tapped: it plays in its place, one at a time, so 12 films cost a phone nothing to look at.
export default function FilmGrid({ films }: { films: readonly { name: string; product: string; about: string }[] }) {
  const [on, setOn] = useState("");
  return <div className={s.grid}>{films.map((f) => <article className={s.card} key={f.name}>
    {on === f.name ? <video src={`/films/${f.name}.mp4`} poster={`/films/${f.name}.jpg`} controls controlsList="nodownload" autoPlay playsInline />
      : <button type="button" onClick={() => setOn(f.name)} aria-label={`Play the ${f.product} film`}><img src={`/films/${f.name}.jpg`} alt="" width={1280} height={720} loading="lazy" /><span><Play size={22} aria-hidden="true" /></span></button>}
    <h2>{f.product}</h2><p>{f.about}</p>
  </article>)}</div>;
}
