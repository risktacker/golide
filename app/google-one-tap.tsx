"use client";

import { useEffect } from "react";
import { signedIn } from "./start-free";
import { readConsent, TRACKING_ON } from "./tracking";

// Google's own small box, "Continue as (their name)" (owner 2026-12-29): it comes up by itself for a visitor who is signed in to Google; one tap and the
// account is open. The id is public (Google Cloud, Credentials, the Web client Supabase uses); empty = off. In Google Cloud that client must list
// https://golidee.com under Authorized JavaScript origins.
const CLIENT_ID = "1044241752428-nee6gv8uip6cjullfaotth9qg967h1sa.apps.googleusercontent.com";
type Google = { accounts: { id: { initialize(o: Record<string, unknown>): void; prompt(): void; cancel(): void } } };
const hex = async (v: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)))).map((b) => b.toString(16).padStart(2, "0")).join("");

export default function GoogleOneTap() {
  useEffect(() => {
    if (!CLIENT_ID || location.hostname !== "golidee.com" || window.top !== window || /^\/(auth|login|admin|checkout)(\/|$)/.test(location.pathname)) return;
    let on = true;
    const start = async () => {
      if (!on || await signedIn() || !on) return;
      const nonce = crypto.randomUUID() + crypto.randomUUID(), s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      const hashed = await hex(nonce);
      s.onload = () => {
        const google = (window as unknown as { google?: Google }).google;
        if (!on || !google) return;
        google.accounts.id.initialize({ client_id: CLIENT_ID, nonce: hashed, use_fedcm_for_prompt: true, context: "signup", callback: async ({ credential }: { credential: string }) => {
          const back = `${location.pathname}${location.search}`;
          const r = await fetch("/api/auth/oauth/one-tap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential, nonce, returnTo: back }) }).catch(() => null);
          const p = await r?.json().catch(() => null);
          if (p?.ok) location.assign(p.returnTo); else location.assign(`/api/auth/oauth/google?returnTo=${encodeURIComponent(back)}`);
        } });
        google.accounts.id.prompt();
      };
      document.head.appendChild(s);
    };
    // one question at a time: after the cookie answer
    const answered = () => { void start(); };
    if (TRACKING_ON && !readConsent()) window.addEventListener("golide-cookies-answered", answered, { once: true }); else void start();
    return () => { on = false; window.removeEventListener("golide-cookies-answered", answered); };
  }, []);
  return null;
}
