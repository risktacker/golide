"use client";

import { useEffect, useState } from "react";
import { signedIn } from "./start-free";
import s from "./library-sync.module.css";

// Saved tools, saved workflows and finished steps live in the browser; for a member they also live in the account. The first time on a browser
// what is there joins the account; after that the account is right. Another member on the same browser never gets the first one's things.
// A visitor who saves something is told once a visit that an account keeps it.
const TOOLS = "golide-saved-tools", FLOWS = "golide-saved-flows", RUN = "golide-run-", MARK = "golide-library-of";
type Lib = { tools: string[]; flows: string[]; runs: Record<string, number[]> };
const read = <T,>(k: string): T[] => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const runKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(RUN));
const here = (): Lib => ({ tools: read<string>(TOOLS), flows: read<string>(FLOWS), runs: Object.fromEntries(runKeys().map((k) => [k.slice(RUN.length), read<number>(k)])) });
const both = <T,>(a: T[] = [], b: T[] = []) => [...new Set([...a, ...b])];
function put(lib: Lib) {
  runKeys().forEach((k) => localStorage.removeItem(k));
  localStorage.setItem(TOOLS, JSON.stringify(lib.tools)); localStorage.setItem(FLOWS, JSON.stringify(lib.flows));
  for (const [k, v] of Object.entries(lib.runs)) localStorage.setItem(RUN + k, JSON.stringify(v));
  window.dispatchEvent(new Event("golide-library"));
}
const send = (lib: Lib) => fetch("/api/library", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(lib), keepalive: true }).catch(() => null);

export default function LibrarySync() {
  const [tell, setTell] = useState(false);
  useEffect(() => {
    if (window.top !== window) return;
    let on = true, timer = 0, last = "", hide = 0, quiet = false;
    const changed = async () => {
      if (quiet) return;
      if (!(await signedIn())) {
        const mine = here(), some = mine.tools.length + mine.flows.length + Object.values(mine.runs).filter((x) => x.length).length;
        let told = false; try { told = !!sessionStorage.getItem("golide-told-keep"); if (some && !told) sessionStorage.setItem("golide-told-keep", "1"); } catch { /* private mode */ }
        if (on && some && !told) { setTell(true); hide = window.setTimeout(() => setTell(false), 9000); }
        return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { const now = JSON.stringify(here()); if (now !== last) { last = now; void send(here()); } }, 500);
    };
    const begin = async () => {
      if (!(await signedIn())) return;
      const r = await fetch("/api/library", { cache: "no-store" }).catch(() => null);
      if (!on || !r?.ok) return;
      const { who, tools, flows, runs } = await r.json() as Lib & { who: string }, theirs = { tools, flows, runs };
      try {
        const mine = here(), before = localStorage.getItem(MARK);
        const lib = before ? theirs : { tools: both(tools, mine.tools), flows: both(flows, mine.flows), runs: Object.fromEntries(both(Object.keys(runs), Object.keys(mine.runs)).map((k) => [k, both(runs[k], mine.runs[k]).sort((a, b) => a - b)])) };
        localStorage.setItem(MARK, who); last = JSON.stringify(lib);
        quiet = true; put(lib); quiet = false;
        if (!before && last !== JSON.stringify(theirs)) void send(lib);
      } catch { /* private mode: the account keeps what it has */ }
    };
    void begin();
    const listen = () => { void changed(); };
    window.addEventListener("golide-library", listen);
    return () => { on = false; window.clearTimeout(hide); window.removeEventListener("golide-library", listen); };
  }, []);
  if (!tell) return null;
  return <div className={s.note} role="status"><span>Kept in this browser only.</span><a href={`/login?new=1&returnTo=${encodeURIComponent(location.pathname + location.search)}`}>Start free to keep it</a><button type="button" aria-label="Close" onClick={() => setTell(false)}>×</button></div>;
}
