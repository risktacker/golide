"use client";

import { useEffect } from "react";
import { applyTheme, readTheme } from "./theme";

// Cards marked data-glow light up under the pointer, the light following it (glow in globals.css). A phone has no pointer, so
// there the card you have scrolled to the middle of the screen is the lit one. Also: a tab you come back to takes the theme
// you chose in another tab.
export default function CardGlow() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>("[data-glow]"); if (!card || e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${e.clientX - r.left}px`); card.style.setProperty("--gy", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    let seen: IntersectionObserver | undefined, added: MutationObserver | undefined;
    if (window.matchMedia("(hover: none)").matches) {
      seen = new IntersectionObserver((list) => { for (const x of list) (x.target as HTMLElement).toggleAttribute("data-lit", x.isIntersecting); }, { rootMargin: "-46% 0px -46% 0px" });
      const watch = () => document.querySelectorAll("[data-glow]").forEach((el) => seen!.observe(el));
      watch(); added = new MutationObserver(watch); added.observe(document.body, { childList: true, subtree: true });
    }
    const back = () => { const t = readTheme(); if (document.visibilityState === "visible" && t && t !== document.documentElement.dataset.theme) applyTheme(t); };
    document.addEventListener("visibilitychange", back);
    return () => { document.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", back); seen?.disconnect(); added?.disconnect(); };
  }, []);
  return null;
}
