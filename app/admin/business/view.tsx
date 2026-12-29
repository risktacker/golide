import type { getBusiness, getPath } from "../../golide-growth";
import { offerById } from "../../offers";
import DayChart from "../day-chart";
import { Desk, Fold, Rank, dayLabel, lastDays, money, when } from "../desk";
import s from "../desk.module.css";

type B = Awaited<ReturnType<typeof getBusiness>>; type P = Awaited<ReturnType<typeof getPath>>;
const one = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const share = (n: number, of: number) => (of ? `${((n / of) * 100).toFixed(1).replace(/\.0$/, "")}%` : "0%");

export default function BusinessView({ b, path, days }: { b: B; path: { now: P; before: P }; days: number }) {
  const { now, before } = path;
  const change = (k: keyof P) => { const d = now[k] - before[k]; return before.visits < 1 ? "" : d === 0 ? "Same as before." : `${Math.abs(d)} ${d > 0 ? "more" : "fewer"} than the ${days} days before.`; };
  const steps: [string, string, string][] = [
    ["Visits", String(now.visits), change("visits")],
    ["New accounts", String(now.accounts), `${share(now.accounts, now.visits)} of visits. ${change("accounts")}`],
    ["Checkouts opened", String(now.checkouts), change("checkouts")],
    ["Paid", String(now.paid), now.checkouts ? `${share(now.paid, now.checkouts)} of opened checkouts.` : ""],
    ["Money in", money(now.cents), change("cents").replace(/^(\d+)/, (c) => money(Number(c))).replace("fewer", "less")],
  ];
  const headline = now.visits < 1 ? "No visits yet in this period." : now.accounts < 1 ? "People visit. Nobody opens an account." : now.checkouts < 1 ? "People join. Nobody opens a checkout yet."
    : now.paid < 1 ? "Checkouts are opened. None is paid yet." : `${one(now.paid, "sale")}, ${money(now.cents)}.`;
  const momo = b.orders.filter((o) => o.status === "momo_submitted" || o.status === "awaiting_momo"), asks = b.requests.filter((r) => r.status === "new");
  const jobs = b.orders.filter((o) => o.status === "paid" && ["service", "listing"].includes(offerById(o.offer_id)?.lane || "") && (o.paid_at || 0) > Date.now() - 7 * 86400000);
  const m = <T extends { day: string }>(list: T[]) => new Map(list.map((x) => [x.day, x]));
  const v = m(b.visitors), l = m(b.leadsByDay), c = m(b.clicksByDay);
  const daily = lastDays(days).map((d) => ({ day: d, label: dayLabel(d), n: v.get(d)?.u || 0, more: [["New contacts", l.get(d)?.n || 0], ["Tool clicks", c.get(d)?.n || 0]] as [string, number][] }));
  const item = (id: string) => offerById(id)?.name || id;

  return <Desk on="/admin/business" days={days}>
    <h1>{headline}</h1>
    <ol className={s.path}>{steps.map(([name, n, note]) => <li key={name}><span>{name}</span><b>{n}</b><small>{note}</small></li>)}</ol>

    <section className={s.block}><div className={s.cardHead}><h2>Waiting for you</h2></div>
      <div className={s.waiting} style={{ marginTop: 0 }}>{momo.length + asks.length + jobs.length === 0 ? <p>Nothing. Mobile money to confirm, paid jobs and Premium requests show here.</p> : <ul>
        {momo.map((o) => <li key={o.id}><div>{item(o.offer_id)}, {money(o.amount_cents)} by mobile money<small>{o.email} · {o.status === "momo_submitted" ? "says it is sent: " : "not sent yet: "}{o.note.replace(/^momo: /, "")}</small></div>
          <form method="post" action="/api/admin/orders"><input type="hidden" name="order" value={o.id} /><button type="submit">Confirm paid</button></form></li>)}
        {jobs.map((o) => <li key={o.id}><div>{item(o.offer_id)} is paid. Answer within 24 hours.<small>{o.email} · {when(o.paid_at || o.created_at)}</small></div><a href={`mailto:${o.email}`}>Write to them</a></li>)}
        {asks.map((r) => <li key={r.id}><div>Premium setup: {r.workflow || "their own idea"}<small>{r.email} · {r.details}</small></div><a href={`mailto:${r.email}`}>Write to them</a></li>)}
      </ul>}</div></section>

    <section className={s.block}><div className={s.cardHead}><h2>Visits a day</h2><span className={s.note}>One person counts once a day. Lusaka time.</span></div><DayChart rows={daily} what="Visits" /></section>

    <div className={s.cols}>
      <Rank title="Tools people click" note="Clicks to the tool's own site" rows={b.clicksByTool.slice(0, 8).map((x) => [x.tool, x.n])} empty="No clicks to a tool's site in this period." />
      <Rank title="Pages those clicks come from" rows={b.clickPages.slice(0, 8).map((x) => [x.path || "Front page", x.n])} empty="Fills up with the first tool clicks." />
    </div>

    <section className={s.block}>
      <Fold id="orders" open={b.orders.some((o) => o.status === "paid")} title="Orders" head={["When", "What", "Buyer", "Amount", "State", "Order"]} empty="No checkout opened yet."
        rows={b.orders.map((o) => [when(o.created_at), item(o.offer_id), o.email, `${money(o.amount_cents)}${o.interval === "month" ? " a month" : ""}`,
          o.status === "paid" ? <span key="p" className={s.paid}>Paid {o.paid_at ? when(o.paid_at) : ""}</span> : /momo/.test(o.status) ? "Mobile money" : o.note && !o.note.startsWith("ok:") ? "Failed to start" : "Opened, not paid", o.id])} />
      <Fold title="Contacts" head={["Email", "Name", "Came in on", "Last page", "Score", "State", "Country", "Updated"]} empty="Nobody has left an email yet."
        rows={b.leads.map((x) => [x.email, x.name || "", x.first_source || "", x.last_source || "", x.score, x.status, x.country || "", when(x.updated_at)])} />
      <Fold title="Premium requests" head={["When", "Member", "Workflow", "What they need", "State"]} empty="No requests yet." rows={b.requests.map((r) => [when(r.created_at), r.email, r.workflow || "own idea", r.details, r.status])} />
      <Fold title="Affiliate links" count={`${b.affiliates.filter((a) => a.status === "live").length} live of ${b.affiliates.length}`} head={["Tool", "Network", "State", "Commission"]} empty="No links yet." rows={b.affiliates.map((a) => [a.tool_id, a.network || "", a.status, a.commission || ""])} />
      <Fold title="Emails" count={b.outbox.map((o) => `${o.n} ${o.status}`).join(", ") || "none"} head={["State", "Emails"]} empty="No email sent yet." rows={b.outbox.map((o) => [o.status, o.n])} />
      <Fold title="Day by day" count={`${days} days`} head={["Day", "Visits", "New contacts", "Tool clicks"]} empty="" rows={[...daily].reverse().map((d) => [d.label, d.n, ...d.more.map(([, n]) => n)])} />
    </section>
  </Desk>;
}
