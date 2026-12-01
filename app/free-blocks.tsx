"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

// The 3D blocks from GOLIDE's videos, on the front of golidee.com (owner 2026-12-01: "things which are good shown to
// everybody... when they click each one, that's when it's previewed, the movement, live"). One live stage (an iframe
// of /free/embed, its own three.js page, so one 3D context at a time); it moves through the blocks by itself until
// someone picks one.
type Block = { id: string; group: string; name: string; use: string };
const GROUPS: Record<string, string> = { glass: "Devices", hero: "Objects", metaphor: "Ideas" };
const DOT: Record<string, string> = { glass: "#38BDF8", hero: "#E9C46A", metaphor: "#41E6A1" };

export default function FreeBlocks() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [current, setCurrent] = useState("metaphor-scales");
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    fetch("/free/blocks.json").then((r) => r.json()).then((d) => setBlocks(d.blocks || [])).catch(() => {});
  }, []);
  useEffect(() => {
    if (picked || !blocks.length) return;
    const order = [...blocks.filter((b) => b.group === "metaphor"), ...blocks.filter((b) => b.group !== "metaphor")];
    const t = setInterval(() => setCurrent((id) => order[(order.findIndex((b) => b.id === id) + 1) % order.length].id), 7000);
    return () => clearInterval(t);
  }, [picked, blocks]);

  const block = blocks.find((b) => b.id === current);
  return <section className="shell" id="free-3d" aria-labelledby="free-3d-title" style={{ padding: "56px 0 24px" }}>
    <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
      <div>
        <p style={{ color: "var(--gold, #E9C46A)", letterSpacing: ".14em", fontWeight: 700, fontSize: ".75rem", textTransform: "uppercase", margin: 0 }}>Free, playing live</p>
        <h2 id="free-3d-title" style={{ margin: ".25em 0 0" }}>The 3D blocks from our videos</h2>
      </div>
      <a href={`/api/free/download?block=${current}&from=home`} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 16px", borderRadius: 12, background: "#E9C46A", color: "#0b0c10", fontWeight: 700, textDecoration: "none" }}>
        <Download size={16} aria-hidden="true" /> Download all, free
      </a>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, alignItems: "start" }}>
      <div style={{ position: "relative", aspectRatio: "1", borderRadius: 22, overflow: "hidden", border: "1px solid rgba(233,196,106,.35)", background: "#07080B" }}>
        <iframe key={current} src={`/free/embed?id=${current}`} title={block ? `${block.name}, playing live` : "3D block"} loading="lazy"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
        <span style={{ position: "absolute", top: 14, left: 14, fontSize: ".7rem", fontWeight: 800, letterSpacing: ".1em", color: "#0b0c10", background: "#E9C46A", borderRadius: 999, padding: "4px 10px" }}>LIVE</span>
        {block && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 18px 16px", background: "linear-gradient(transparent, rgba(7,8,11,.92))", color: "#ECEDEF" }}>
          <strong style={{ display: "block", fontSize: "1.15rem" }}>{block.name}</strong>
          <span style={{ opacity: .75, fontSize: ".9rem" }}>{block.use}</span>
        </div>}
      </div>
      <div>
        {Object.entries(GROUPS).map(([g, title]) => <div key={g} style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 8px", fontWeight: 700, opacity: .8 }}>{title}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {blocks.filter((b) => b.group === g).map((b) => <button key={b.id} type="button" onClick={() => { setPicked(true); setCurrent(b.id); }}
              aria-pressed={b.id === current}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 13px", borderRadius: 999, cursor: "pointer", font: "inherit", fontSize: ".9rem",
                border: b.id === current ? "1px solid #E9C46A" : "1px solid rgba(127,127,140,.35)", background: b.id === current ? "rgba(233,196,106,.16)" : "transparent", color: "inherit" }}>
              <span style={{ width: 9, height: 9, borderRadius: 9, background: DOT[g] }} />{b.name}
            </button>)}
          </div>
        </div>)}
        <p style={{ opacity: .7, fontSize: ".9rem", marginTop: 6 }}>Tap one to watch it move. Every block is free to use in your own videos and pages; downloading needs a free GOLIDE account. <a href="/free/" style={{ color: "#E9C46A" }}>See them all</a></p>
      </div>
    </div>
  </section>;
}
