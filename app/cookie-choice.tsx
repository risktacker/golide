"use client";

import { useEffect, useState } from "react";
import { readConsent, saveConsent, startTags, tell, TRACKING_ON } from "./tracking";
import styles from "./cookie-choice.module.css";

// The cookie question, asked once of everyone. Two equal buttons: a yes only counts when no is as easy.
export default function CookieChoice() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!TRACKING_ON || window.top !== window) return; // a 3D block inside another page asks nothing
    startTags();
    const ask = () => setOpen(true);
    window.addEventListener("golide-cookies", ask);
    const wait = readConsent() || /^\/(auth|admin)(\/|$)/.test(location.pathname) ? 0 : window.setTimeout(ask, 1200);
    return () => { window.removeEventListener("golide-cookies", ask); window.clearTimeout(wait); };
  }, []);
  if (!open) return null;
  const answer = (a: "yes" | "no") => { setOpen(false); saveConsent(a); window.dispatchEvent(new Event("golide-cookies-answered")); };
  return <section className={styles.card} role="region" aria-label="Cookies">
    <h2>Can we use cookies?</h2>
    <p>They show us which pages and ads bring people here. Google and Meta receive that too. Signing in works either way. <a href="/privacy#cookies">Read more</a></p>
    <div><button type="button" onClick={() => answer("no")}>No thanks</button><button type="button" onClick={() => answer("yes")}>Accept</button></div>
  </section>;
}

export function ChangeCookies() {
  return TRACKING_ON ? <button type="button" className={styles.change} onClick={() => window.dispatchEvent(new Event("golide-cookies"))}>Change my cookie choice</button> : null;
}

export function Tell(props: { what: "signup" | "checkout" | "purchase"; item?: string; usd?: number; once?: string }) {
  const { what, item, usd, once } = props;
  useEffect(() => { tell(what, { item, usd, once }); }, [what, item, usd, once]);
  return null;
}
