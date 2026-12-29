"use client";

import { useEffect, useState } from "react";

// The gold button at the top of every page: "Start free" for a visitor, "Get Pro" once signed in. It comes back to the page they were on.
let asking: Promise<boolean> | null = null;
export const signedIn = () => asking ||= fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null)).then((p) => Boolean(p?.user), () => false);

export default function StartFree({ className, gold }: { className: string; gold: string }) {
  const [to, setTo] = useState("");
  const [member, setMember] = useState(false);
  useEffect(() => { let on = true; void signedIn().then((yes) => { if (!on) return; setMember(yes); setTo(`${location.pathname}${location.search}`); }); return () => { on = false; }; }, []);
  if (member) return <a className={className} href="https://golidee.com/pricing">Get Pro</a>;
  return <a className={`${className} ${gold}`} href={`https://golidee.com/login?new=1${to && !to.startsWith("/login") ? `&returnTo=${encodeURIComponent(to)}` : ""}`}>Start free</a>;
}
