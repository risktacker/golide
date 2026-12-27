import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GOCLIP_FREE_MINUTES, type Offer } from "../../offers";
import ClipPlayer from "../../clips/clip-player";
import { ready, SOURCE } from "../../clips/clips";
import PenLine from "./pen-line";
import b from "../../biz.module.css";
import w from "./welcome.module.css";

// What somebody sees the moment they have paid (owner 2026-12-27: "the thanks page is not enough for someone who just bought your service").
// GoClip opens on their videos, where the first clip is made, never on the plan page. Everything else opens what was bought.
// Small pieces shooting up from under the cards (without cards: from under the button), a few volleys and then it is quiet
const SPARKS = Array.from({ length: 44 }, (_, i) => { const from = ((i * 61) % 101) - 50; return { from, x: Math.round(from * 2.6 + ((i * 37) % 81) - 40), y: -(250 + (i * 83) % 260), turn: (i * 97) % 720, late: ((i * 53) % 230) / 100, size: 3 + (i * 7) % 4 }; });
const Sparks = () => <div className={w.sparks} aria-hidden="true">{SPARKS.map((s, i) => <i key={i} data-tone={i % 3} style={{ left: `calc(50% + ${s.from}%)`, width: s.size, height: i % 3 === 1 ? s.size : s.size * 1.7, "--x": `${s.x}px`, "--y": `${s.y}px`, "--r": `${s.turn}deg`, animationDelay: `${(s.late + 0.5).toFixed(2)}s` } as CSSProperties} />)}</div>;

// The fan of clips under every GoClip welcome
const Fan = () => <><div className={w.fan}><PenLine /><Sparks />{ready().slice(0, 5).map((c, i) => <div key={c.id} data-n={i}><ClipPlayer id={c.id} title={c.title} share={0.12} /></div>)}</div>
  <p className={w.fine}>Clips made by GoClip, cut from videos by <a href={SOURCE.url} target="_blank" rel="noopener">{SOURCE.name}</a>.</p></>;
const Minutes = ({ n }: { n: number }) => <p className={w.count}><b style={{ "--to": n } as CSSProperties}><span>{n}</span></b> minutes are ready to use.</p>;

/** Somebody's first visit to GoClip on the free plan (owner 2026-12-27): the same welcome, once, with the way to more minutes beside it. */
export function FreeWelcome({ name, starter }: { name: string; starter: Offer }) {
  const first = name.includes("@") ? "" : name.trim().split(/\s+/)[0] || "";
  return <section className={w.box}>
    <h1>{`Welcome to GoClip${first ? `, ${first}` : ""}.`}</h1>
    <Minutes n={GOCLIP_FREE_MINUTES} />
    <div className={w.two}><Link className={`${b.btn} ${w.go}`} href="/goclip/app" prefetch={false}>Make your first clips <ArrowRight size={18} aria-hidden="true" /></Link>
      <Link className={`${b.ghost} ${w.go}`} href="/goclip/app#upgrade" prefetch={false}>Upgrade</Link></div>
    <p className={w.fine}>Starter: {starter.includes[0].toLowerCase()}, no GoClip tag, ${starter.priceUsd} a month.</p>
    <Fan />
  </section>;
}

export default function Welcome({ offer, name, email, order }: { offer: Offer; name: string; email: string; order: string }) {
  const goclip = offer.lane === "goclip", pack = offer.id === "goclip-minutes-100", minutes = goclip ? Number(/^\d+/.exec(offer.includes[0])?.[0] || 0) : 0;
  // whoever signed up with an email address has no name: greeted without one, never by the address
  const first = name.includes("@") ? "" : name.trim().split(/\s+/)[0] || "", what = offer.name.replace(/:.*/, "");
  const go = goclip ? { href: "/goclip/app", say: pack ? "Make more clips" : "Make your first clips" } : offer.lane === "membership" ? { href: "/account", say: "Open your account" }
    : offer.id === "video-pack" ? { href: "/account", say: "Download your pack" } : { href: "/account", say: "See your order" };
  const next = offer.lane === "service" ? "We reply within 24 hours with the plan." : offer.lane === "listing" ? "We email you within 24 hours to publish your listing." : offer.summary;
  return <section className={w.box}>
    <h1>{pack ? `Topped up${first ? `, ${first}` : ""}.` : `Welcome to ${what}${first ? `, ${first}` : ""}.`}</h1>
    {minutes > 0 ? <Minutes n={minutes} /> : <p className={w.count}>{next}</p>}
    <Link className={`${b.btn} ${w.go}`} href={go.href} prefetch={false}>{go.say} <ArrowRight size={18} aria-hidden="true" /></Link>
    {!goclip && <div className={w.under}><Sparks /></div>}
    {goclip && <Fan />}
    <p className={w.fine}>Receipt to {email} · Order {order}{goclip && <> · <Link href="/goclip/app#minutes" prefetch={false}>Your plan</Link></>}</p>
  </section>;
}
