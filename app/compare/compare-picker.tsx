"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TOOLS } from "../ai/data";
import { Pick } from "../ai/ask";
import f from "../ai/front.module.css";

// Pick two or three tools; the choice lives in the address so a comparison can be shared.
export default function ComparePicker() {
  const router = useRouter();
  const params = useSearchParams();
  const [ids, setIds] = useState<string[]>(["", "", ""]);
  useEffect(() => {
    const from = (params.get("t") || "").split(",").filter((x) => TOOLS.some((t) => t.id === x)).slice(0, 3);
    const frame = requestAnimationFrame(() => setIds([...from, "", "", ""].slice(0, 3)));
    try { localStorage.setItem("golide-compare", JSON.stringify(from)); } catch { /* ignore */ }
    return () => cancelAnimationFrame(frame);
  }, [params]);
  const change = (i: number, v: string) => {
    const next = [...ids]; next[i] = v;
    if (next.filter(Boolean).length < 2) { setIds(next); return; }
    router.replace(`/compare?t=${next.filter(Boolean).join(",")}`, { scroll: false });
  };
  const pick = (i: number, label: string, empty: string) => <Pick label={label} value={ids[i]} onChange={(v) => change(i, v)}
    options={[["", empty], ...TOOLS.filter((t) => t.id === ids[i] || !ids.includes(t.id)).map((t) => [t.id, t.name] as const)]} />;
  return <div className={f.bar}>{pick(0, "Compare", "a tool")}{pick(1, "with", "a tool")}{ids[0] && ids[1] && pick(2, "and", "a third")}</div>;
}
