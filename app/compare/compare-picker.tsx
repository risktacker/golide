"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TOOLS } from "../ai/data";
import styles from "../ai/ai.module.css";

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
    router.replace(`/compare?t=${next.filter(Boolean).join(",")}`, { scroll: false });
  };
  return <div className={styles.picker}>
    {ids.map((id, i) => <select key={i} aria-label={`Tool ${i + 1}`} value={id} onChange={(e) => change(i, e.target.value)}>
      <option value="">{i < 2 ? `Choose tool ${i + 1}` : "Add a third tool (optional)"}</option>
      {TOOLS.filter((t) => t.id === id || !ids.includes(t.id)).map((t) => <option key={t.id} value={t.id}>{t.name} · {t.category}</option>)}
    </select>)}
  </div>;
}
