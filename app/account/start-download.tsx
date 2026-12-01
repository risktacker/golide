"use client";

import { useEffect } from "react";

// Starts the kit download once, then drops ?download from the address so a refresh doesn't download (and record) again.
export default function StartDownload({ href }: { href: string }) {
  useEffect(() => {
    window.history.replaceState(null, "", "/account");
    window.location.assign(href);
  }, [href]);
  return null;
}
