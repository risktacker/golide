"use client";

import { useEffect, useState } from "react";
import { newTab } from "./new-tab";

// The navbar's Studio link (owner 2026-12-25): the owner signed in as admin gets "Studio", the admin at studio.golidee.com; everyone
// else, signed in or not, gets "Studio work", the showcase. Every other Studio button on the site is always /studio-work.
export default function StudioNavLink({ className }: { className?: string }) {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then((r) => r.ok ? r.json() : null).then((p) => { if (active) setAdmin(Boolean(p?.user?.isAdmin)); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const href = admin ? "https://studio.golidee.com/" : "https://golidee.com/studio-work";
  return <a className={className} href={href} {...newTab(href)}>{admin ? "Studio" : "Studio work"}</a>;
}
