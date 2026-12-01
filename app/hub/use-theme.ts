"use client";

import { useEffect, useState } from "react";

// The site theme as set on <html data-theme> by the layout script and the theme toggle; follows every change.
export function useSiteTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setTheme(html.dataset.theme === "dark" ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}
