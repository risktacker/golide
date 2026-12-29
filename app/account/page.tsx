import type { Metadata } from "next";
import { env } from "cloudflare:workers";
import Link from "next/link";
import { headers } from "next/headers";
import { requireGolideUser } from "../golide-auth";
import { getAccountRecord } from "../golide-records";
import { Footer, Header } from "../shared";
import { getAccess } from "../access";
import { entitlementsFor } from "../golide-pay";
import { goclipMode } from "../golide-goclip";
import { getLibrary } from "../my-library";
import { FREE_FLOW, WORKFLOWS, minutes, toolById } from "../ai/data";
import ToolLogo from "../ai/logo";
import { GOCLIP_FREE_MINUTES, offerById } from "../offers";
import PremiumRequest from "./premium-request";
import StartDownload from "./start-download";
import b from "../biz.module.css";
import s from "./account.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your account  -  GOLIDE", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ download?: string | string[]; from?: string | string[] }> };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) || "";
const slug = (v: string) => (/^[a-z0-9][a-z0-9-]{0,59}$/.test(v) ? v : "");
const day = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lusaka" });

// Block names come from the same blocks.json the free library uses, read from this deploy's static files.
async function blockNames(): Promise<Record<string, string>> {
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") || "https"}://${h.get("host") || "golidee.com"}`;
  const res = await env.ASSETS.fetch(new Request(new URL("/free/blocks.json", origin)));
  if (!res.ok) return {};
  const { blocks } = await res.json() as { blocks: { id: string; name: string }[] };
  return Object.fromEntries(blocks.map((x) => [x.id, x.name]));
}

// Each person's own page (owner 2026-12-29: "what are they getting in return for signup"): what they were doing, what they kept, what is theirs, the
// plan. No settings yet, on purpose. Arriving with ?download=<block> (straight after signing in to download) starts the kit download here.
export default async function AccountPage({ searchParams }: Props) {
  const params = await searchParams;
  const download = slug(one(params.download)), from = slug(one(params.from));
  const user = await requireGolideUser(download ? `/account?download=${download}${from ? `&from=${from}` : ""}` : "/account");
  const cookie = (await headers()).get("cookie") || "";
  const [{ user: record, downloads }, names, { tier, owns }, owned, lib, goclip] = await Promise.all([getAccountRecord(user.id), blockNames().catch(() => ({} as Record<string, string>)), getAccess(),
    entitlementsFor(user.email).catch(() => []), getLibrary(user.id).catch(() => ({ tools: [], flows: [], runs: {} } as Awaited<ReturnType<typeof getLibrary>>)), goclipMode(cookie)]);
  const plan = tier === "premium" ? "Premium" : tier === "pro" ? "Pro" : "Free";
  const downloadUrl = download ? `/api/free/download?block=${download === "kit" ? "" : download}&from=${from || "account"}` : "";
  const flow = (id: string) => WORKFLOWS.find((w) => w.slug === id), free = flow(FREE_FLOW)!;
  const started = Object.entries(lib.runs).flatMap(([id, done]) => { const w = flow(id); return w && done.length < w.steps.length ? [{ w, done: done.length }] : []; });
  const kept = lib.flows.flatMap((id) => { const w = flow(id); return w && !started.some((x) => x.w === w) ? [w] : []; });
  const tools = lib.tools.flatMap((id) => { const t = toolById(id); return t ? [t] : []; });
  const active = owned.filter((e) => e.status === "active");

  return <main className={`neo-site ${b.page}`}><Header />
    <div className={`shell ${s.wrap}`}>
      <header className={s.head}><div><h1>Hi, {user.displayName.split(/\s+/)[0] || user.email}</h1><p>{user.email}{record ? `, with GOLIDE since ${day(record.first_seen_at)}` : ""}</p></div>
        <form action="/auth/signout" method="post"><input type="hidden" name="returnTo" value="/" /><button type="submit">Sign out</button></form></header>

      {downloadUrl && <div className={s.notice} role="status"><StartDownload href={downloadUrl} /><span>Your 3D kit is downloading.</span><a href={downloadUrl}>Download again</a></div>}

      <section className={s.sec}><h2>{started.length ? "Carry on" : "Start here"}</h2>
        <ul className={s.flows}>{started.length ? started.map(({ w, done }) => <li key={w.slug}><Link href={`/workflows/${w.slug}#step-${done + 1}`}><b>{w.title}</b><span>{done} of {w.steps.length} steps done</span><i aria-hidden="true"><u style={{ width: `${(done / w.steps.length) * 100}%` }} /></i></Link></li>)
          : <li><Link href={`/workflows/${free.slug}`}><b>{free.title}</b><span>{plan === "Free" ? "Yours whole, with every prompt." : "Every prompt included."} {minutes(free.minutes)}, {free.steps.length} steps.</span></Link></li>}</ul></section>

      <section className={s.sec}><h2>Yours</h2><ul className={s.list}>
        <li><div><b>GoClip</b><span>{goclip.mode === "open" ? `Turns a long video into edited Shorts. ${GOCLIP_FREE_MINUTES} free minutes, once, while free spots last.` : `Turns a long video into edited Shorts. It opens on 1 January 2027 with ${GOCLIP_FREE_MINUTES} free minutes while free spots last.`}</span></div><Link href={goclip.enter ? "/goclip/app" : "/goclip"}>{goclip.enter ? "Open GoClip" : "See GoClip"}</Link></li>
        <li><div><b>The 3D icon kit</b><span>22 animated 3D icons.{downloads[0] ? ` You last took it on ${day(downloads[0].created_at)}${names[downloads[0].block_id] ? `, from ${names[downloads[0].block_id]}` : ""}.` : ""}</span></div><a href="/api/free/download?block=&from=account">Download</a></li>
        {(plan !== "Free" || owns.has("video-pack")) && <li><div><b>The 3D video pack</b><span>Every icon as a transparent and green-screen video.</span></div><a href="/api/paid/video-pack">Download</a></li>}
        {plan !== "Free" && <li><div><b>The 12 workflow packs</b><span>Steps, prompts and a checklist, to print.</span></div><Link href="/packs">Open</Link></li>}
      </ul></section>

      <section className={s.sec}><h2>Saved</h2>
        {tools.length + kept.length === 0 ? <p className={s.none}>Nothing yet. Press Save on a <Link href="/ai-tools">tool</Link> or a <Link href="/workflows">workflow</Link> and it is here, on every device.</p> :
          <ul className={s.saved}>{tools.map((t) => <li key={t.id}><Link href={`/ai-tools/${t.id}`}><ToolLogo tool={t} size="row" /><span><b>{t.name}</b>{t.bestFor}</span></Link></li>)}
            {kept.map((w) => <li key={w.slug}><Link href={`/workflows/${w.slug}`}><span><b>{w.title}</b>Workflow, {w.steps.length} steps</span></Link></li>)}</ul>}</section>

      {plan === "Premium" && <section className={s.sec}><h2>This month&apos;s workflow setup</h2><PremiumRequest workflows={WORKFLOWS.map((w) => ({ slug: w.slug, title: w.title }))} /></section>}

      <section className={s.sec}><h2>Your plan</h2><ul className={s.list}>
        <li><div><b>GOLIDE {plan}</b><span>{plan === "Free" ? `Pro adds every prompt of all 12 workflows, the printable packs and the video pack. $${offerById("pro")!.priceUsd} a month.` : plan === "Pro" ? `Premium adds one workflow set up for you every month. $${offerById("premium")!.priceUsd} a month.` : "You have everything we offer."}</span></div>
          {plan !== "Premium" && <Link href={plan === "Free" ? "/checkout/pro" : "/checkout/premium"}>{plan === "Free" ? "Get Pro" : "Get Premium"}</Link>}</li>
        {active.map((e) => <li key={e.order_id + e.entitlement}><div><b>{offerById(e.entitlement)?.name || e.entitlement}</b><span>{e.expires_at ? `Paid until ${day(e.expires_at)}` : "Yours for good"}. Order {e.order_id}.</span></div></li>)}
      </ul></section>
    </div><Footer /></main>;
}
