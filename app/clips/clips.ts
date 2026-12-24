// Clips GoClip really made (owner 2026-12-24: "we already have many edited shorts, add them as examples").
// `ready` clips carry the edit every customer gets (remotion/auto); `studio` clips carry the edit GOLIDE Studio writes by hand
// for a client. The GoClip page shows only `ready` ones: a buyer must see what a buyer gets. New ones: clips-to-site.yml.
export type Clip = { id: string; title: string; edit: "ready" | "studio" };
export const SOURCE = { name: "Marques Brownlee", url: "https://www.youtube.com/@mkbhd" };
// About 15 seconds of each clip, not the whole of it: enough to see the edit, light to load, and the video stays its maker's.
export const CLIPS: Clip[] = [
  { id: "home-watch", title: "Product pictures the moment he names them", edit: "ready" },
  { id: "new-phone", title: "A spoken list becomes a list on screen", edit: "ready" },
  { id: "smart-home", title: "The page he talks about, shown", edit: "ready" },
  { id: "fast-phone", title: "Logos and key points as they come up", edit: "ready" },
  { id: "home-hub", title: "A wide shot, kept whole", edit: "ready" },
  { id: "new-chip", title: "A new chip, drawn while he names it", edit: "studio" },
  { id: "battery", title: "The battery number, shown big", edit: "studio" },
  { id: "home-screen", title: "Two screens compared side by side", edit: "studio" },
];
export const ready = () => CLIPS.filter((c) => c.edit === "ready");
export const studio = () => CLIPS.filter((c) => c.edit === "studio");
