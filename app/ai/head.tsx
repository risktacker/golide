import type { ReactNode } from "react";
import Link from "next/link";
import f from "./front.module.css";

const UP = { tools: ["/ai-tools", "AI tools"], workflows: ["/workflows", "Workflows"], compare: ["/compare", "Compare"] } as const;

/** The top of one page of the AI section: the way back, a calm title, one line, what to know at a glance, and its button. */
export default function AiHead({ title, text, facts, action, on }: { title: string; text: string; facts?: string[]; action?: ReactNode; on: keyof typeof UP }) {
  return <div className={`${f.top} ${f.one}`}><div>
    <nav aria-label="Breadcrumb"><Link href={UP[on][0]}>{UP[on][1]}</Link></nav>
    <h1>{title}</h1><p>{text}</p>{facts && <p className={f.facts}>{facts.map((x) => <span key={x}>{x}</span>)}</p>}</div>{action}</div>;
}
