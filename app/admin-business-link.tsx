"use client";

import { useEffect, useState } from "react";
import { newTab } from "./new-tab";

// Owner only (owner 2026-12-16: "the leads and checks are not in the UI"): a direct link to the business dashboard
// (leads, clicks, orders, mobile money confirmations, outbox) next to Studio. Hidden for everyone else.
export default function AdminBusinessLink({ className, children = "Business" }: { className?: string; children?: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then((r) => r.ok ? r.json() : null)
      .then((p) => { if (active) setIsAdmin(Boolean(p?.user?.isAdmin)); })
      .catch(() => { if (active) setIsAdmin(false); });
    return () => { active = false; };
  }, []);
  if (!isAdmin) return null;
  return <a className={className} href="https://golidee.com/admin/business" {...newTab("/admin/business")}>{children}</a>;
}
