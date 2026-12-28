"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TOOLS } from "../ai/data";
import { Word } from "../ai/ask";
import f from "../ai/front.module.css";

// Pick two or three tools inside the sentence; the choice lives in the address so a comparison can be shared.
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
  const word = (i: number, empty: string) => <Word label={`Tool ${i + 1}`} value={ids[i]} onChange={(v) => change(i, v)}
    options={[["", empty], ...TOOLS.filter((t) => t.id === ids[i] || !ids.includes(t.id)).map((t) => [t.id, t.name] as const)]} />;
  return <><div className={f.ask}>{word(0, "This tool")} or {word(1, "that one")}?</div>
    {ids[0] && ids[1] && <p className={f.third}>{ids[2] ? "And also " : "Unsure? "}{word(2, "Add a third tool")}</p>}</>;
}
