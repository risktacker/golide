"use client";

import type { Tool } from "./data";
import { logoOf } from "./profiles";
import styles from "./ai.module.css";

// A tool's real logo (its site icon) over its first letter; if the icon cannot load, the letter stays.
export default function ToolLogo({ tool, size }: { tool: Tool; size?: "small" | "big" }) {
  return <span className={`${styles.logo} ${size ? styles[size] : ""}`} title={tool.name}>
    <b aria-hidden="true">{tool.name[0]}</b>
    <img src={logoOf(tool)} alt="" loading="lazy" width={64} height={64} onError={(e) => { e.currentTarget.style.display = "none"; }} />
  </span>;
}
