"use client";

import { useEffect } from "react";

// One scroll loop for the whole front page (page-local, no shared engine). It writes a progress value --p (0..1) on
// every [data-x] element and tells the GOLIDE mark which exhibit the visitor has reached.
//   data-x="pin"   a tall section with a sticky stage: 0 when its top meets the viewport top, 1 when its bottom does
//   data-x="enter" a normal section: 0 as its top enters the bottom of the viewport, 1 once it has risen 85% of a screen
// Everything visual is CSS driven from --p, so a frame costs one style write per visible section.
export type ExhibitState = { current: number; reached: number; done: boolean };
export const EXHIBIT_EVENT = "golide:exhibit";

export default function HubDriver() {
  useEffect(() => {
    const html = document.documentElement;
    const before = { theme: html.dataset.theme, dark: html.classList.contains("dark") };
    html.dataset.theme = "dark"; html.classList.add("dark"); html.dataset.page = "home";

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const acts = [...document.querySelectorAll<HTMLElement>("[data-x]")];
    const exhibits = [...document.querySelectorAll<HTMLElement>("[data-exhibit]")];
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    let reached = -1, lastKey = "", frame = 0;
    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

    const tick = () => {
      frame = 0;
      const vh = innerHeight;
      for (const el of acts) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = reduced.matches ? 1 : el.dataset.x === "pin"
          ? clamp(-r.top / Math.max(1, r.height - vh))
          : clamp((vh - r.top) / (vh * 0.85));
        el.style.setProperty("--p", p.toFixed(4));
      }
      let current = 0;
      exhibits.forEach((el, i) => { if (el.getBoundingClientRect().top <= vh * 0.55) current = i; });
      const last = exhibits[exhibits.length - 1];
      const done = !!last && last.getBoundingClientRect().bottom <= vh + 2;
      reached = Math.max(reached, current);
      const key = `${current}:${reached}:${done}`;
      if (key !== lastKey) {
        lastKey = key;
        window.dispatchEvent(new CustomEvent<ExhibitState>(EXHIBIT_EVENT, { detail: { current, reached, done } }));
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(tick); };

    // The hero's points of light lean slightly with the pointer (fine pointers only, never with reduced motion).
    const lean = (e: PointerEvent) => {
      if (!hero || !fine.matches || reduced.matches) return;
      hero.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      hero.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    };

    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    addEventListener("pointermove", lean, { passive: true });
    reduced.addEventListener("change", request);
    tick();
    return () => {
      removeEventListener("scroll", request); removeEventListener("resize", request); removeEventListener("pointermove", lean);
      reduced.removeEventListener("change", request);
      if (frame) cancelAnimationFrame(frame);
      if (before.theme) html.dataset.theme = before.theme;
      if (!before.dark) html.classList.remove("dark");
      delete html.dataset.page;
    };
  }, []);
  return null;
}
