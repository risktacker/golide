import Link from "next/link";
import { PLANS } from "./plans";
import b from "./biz.module.css";

// Free, Pro and Premium as one board. `short` (the front page) keeps to the price, the promise and the button.
export default function PlanBoard({ current = "", short = false }: { current?: string; short?: boolean }) {
  return <div className={b.plans}>{PLANS.map((p) => <div data-glow key={p.id} className={`${b.plan} ${p.id === "pro" ? b.hot : ""}`}>
    <h3>{p.name}</h3>
    <div className={b.cost}>{p.price}<small>{p.per}</small></div>
    <p>{p.line}</p>
    {current === p.id ? <span className={b.mine}>Your plan</span> : <Link className={p.id === "pro" ? b.btn : b.ghost} href={p.href}>{p.cta}</Link>}
    {!short && <><p className={b.adds}>{p.adds}</p><ul className={b.ticks}>{p.gets.map((g) => <li key={g}>{g}</li>)}</ul></>}
  </div>)}</div>;
}
