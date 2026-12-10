"use client";

import { useEffect } from "react";

// Marks the page as scrolled so the sticky header turns from clear to glass (owner 2026-12-10).
export default function ScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    let tick = 0;
    const set = () => { tick = 0; if (window.scrollY > 8) root.dataset.scrolled = ""; else delete root.dataset.scrolled; };
    const on = () => { if (!tick) tick = requestAnimationFrame(set); };
    set();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(tick); };
  }, []);
  return null;
}
