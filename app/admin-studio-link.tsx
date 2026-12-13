"use client";

import { useEffect, useState } from "react";

// One Studio link for everyone (owner 2026-12-13): the owner signed in with an admin email goes to the admin Studio,
// everyone else to the public showcase of what Studio makes. adminOnly keeps the old behaviour where a public link
// to the showcase already sits beside it (the footer).
export default function AdminStudioLink({ className, children = "Studio", adminOnly = false }:
  { className?: string; children?: React.ReactNode; adminOnly?: boolean }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { if (active) setIsAdmin(Boolean(payload?.user?.isAdmin)); })
      .catch(() => { if (active) setIsAdmin(false); });
    return () => { active = false; };
  }, []);

  if (!isAdmin && adminOnly) return null;
  return <a className={className} href={isAdmin ? "https://studio.golidee.com/" : "https://golidee.com/studio-work"}>{children}</a>;
}
