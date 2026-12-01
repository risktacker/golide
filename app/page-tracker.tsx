"use client";

import { useEffect } from "react";

// One page view per page load (all golidee.com and marketplace pages), sent with sendBeacon so it never slows the page.
export function track(kind: "view" | "play", extra: { block?: string } = {}) {
  try {
    const body = JSON.stringify({ kind, host: location.hostname, path: location.pathname, referrer: document.referrer, ...extra });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch { /* tracking never breaks a page */ }
}

export default function PageTracker() {
  useEffect(() => { track("view"); }, []);
  return null;
}
