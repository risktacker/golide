import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Offer } from "../../offers";
import ClipPlayer from "../../clips/clip-player";
import { ready, SOURCE } from "../../clips/clips";
import b from "../../biz.module.css";
import w from "./welcome.module.css";

// What somebody sees the moment they have paid (owner 2026-12-27: "the thanks page is not enough for someone who just bought your service").
// GoClip opens on their videos, where the first clip is made, never on the plan page. Everything else opens what was bought.
const SPARKS = Array.from({ length: 26 }, (_, i) => ({ x: Math.round(Math.cos(i * 2.399) * (90 + (i * 53) % 330)), y: Math.round(-40 - (i * 71) % 230), turn: (i * 97) % 540, late: ((i * 37) % 24) / 100 }));

export default function Welcome({ offer, name, email, order }: { offer: Offer; name: string; email: string; order: string }) {
  const goclip = offer.lane === "goclip", pack = offer.id === "goclip-minutes-100", minutes = goclip ? Number(/^\d+/.exec(offer.includes[0])?.[0] || 0) : 0;
  const first = name.trim().split(/\s+/)[0] || "", what = offer.name.replace(/:.*/, "");
  const go = goclip ? { href: "/goclip/app", say: pack ? "Make more clips" : "Make your first clips" } : offer.lane === "membership" ? { href: "/account", say: "Open your account" }
    : offer.id === "video-pack" ? { href: "/account", say: "Download your pack" } : { href: "/account", say: "See your order" };
  const next = offer.lane === "service" ? "We reply within 24 hours with the plan." : offer.lane === "listing" ? "We email you within 24 hours to publish your listing." : offer.summary;
  return <section className={w.box}>
    <div className={w.sparks} aria-hidden="true">{SPARKS.map((s, i) => <i key={i} data-tone={i % 3} style={{ "--x": `${s.x}px`, "--y": `${s.y}px`, "--r": `${s.turn}deg`, animationDelay: `${s.late}s` } as CSSProperties} />)}</div>
    <h1>{pack ? `Topped up${first ? `, ${first}` : ""}.` : `Welcome to ${what}${first ? `, ${first}` : ""}.`}</h1>
    {minutes > 0 ? <p className={w.count}><b style={{ "--to": minutes } as CSSProperties}><span>{minutes}</span></b> minutes are ready to use.</p> : <p className={w.count}>{next}</p>}
    <Link className={`${b.btn} ${w.go}`} href={go.href} prefetch={false}>{go.say} <ArrowRight size={18} aria-hidden="true" /></Link>
    {goclip && <><div className={w.fan}>{ready().slice(0, 5).map((c, i) => <div key={c.id} data-n={i}><ClipPlayer id={c.id} title={c.title} /></div>)}</div>
      <p className={w.fine}>Clips made by GoClip, cut from videos by <a href={SOURCE.url} target="_blank" rel="noopener">{SOURCE.name}</a>.</p></>}
    <p className={w.fine}>Receipt to {email} · Order {order}{goclip && <> · <Link href="/goclip/app#minutes" prefetch={false}>Your plan</Link></>}</p>
  </section>;
}
