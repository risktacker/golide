"use client";

import { useState } from "react";
import type { Tool } from "./data";
import { logoOf } from "./profiles";
import styles from "./ai.module.css";

// A tool's real logo (its site icon); its first letter stands there until the icon has come, and stays if it never does.
// An icon can fail before the page is awake, so the picture itself is asked too.
export default function ToolLogo({ tool, size }: { tool: Tool; size?: "small" | "big" | "row" }) {
  const [state, setState] = useState<"" | "ok" | "no">("");
  return <span className={`${styles.logo} ${size ? styles[size] : ""}`} title={tool.name}>
    {state !== "ok" && <b aria-hidden="true">{tool.name[0]}</b>}
    {state !== "no" && <img ref={(el) => { if (el?.complete && state === "") setState(el.naturalWidth ? "ok" : "no"); }} src={logoOf(tool)} alt="" loading="lazy" width={64} height={64}
      onLoad={() => setState("ok")} onError={() => setState("no")} />}
  </span>;
}
