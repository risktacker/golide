import type { Metadata } from "next";
import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { requireGolideUser } from "../golide-auth";
import { getAccountRecord } from "../golide-records";
import { BrandLockup } from "../brand-mark";
import login from "../login/login.module.css";
import styles from "./account.module.css";
import { getAccess } from "../access";
import { entitlementsFor } from "../golide-pay";
import PremiumRequest from "./premium-request";
import { WORKFLOWS } from "../ai/data";
import StartDownload from "./start-download";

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
  if (!res.ok) throw new Error(`blocks.json missing from this deploy (${res.status})`);
  const { blocks } = await res.json() as { blocks: { id: string; name: string }[] };
  return Object.fromEntries(blocks.map((b) => [b.id, b.name]));
}

// Each person's own page (owner 2026-12-01: "a page for each user"): who they are, when they joined and every download.
// Arriving with ?download=<block> (straight after signing in to download) starts the kit download here.
export default async function AccountPage({ searchParams }: Props) {
  const params = await searchParams;
  const download = slug(one(params.download));
  const from = slug(one(params.from));
  const returnTo = download ? `/account?download=${download}${from ? `&from=${from}` : ""}` : "/account";
  const user = await requireGolideUser(returnTo);
  const [{ user: record, downloads }, names] = await Promise.all([getAccountRecord(user.id), blockNames()]);
  const [{ tier, owns }, owned] = await Promise.all([getAccess(), entitlementsFor(user.email).catch(() => [])]);
  const plan = tier === "premium" ? "Premium" : tier === "pro" ? "Pro" : "Free";
  const firstName = user.displayName.split(/\s+/)[0] || user.email;
  const downloadUrl = download ? `/api/free/download?block=${download === "kit" ? "" : download}&from=${from || "account"}` : "";

  return <main className={login.page}>
    <section className={`${login.card} ${styles.card}`}>
      <a className={login.brand} href="https://golidee.com/" aria-label="GOLIDE home"><BrandLockup/></a>
      <p className={login.eyebrow}>GOLIDE ACCOUNT</p>
      <h1>Hi, {firstName}.</h1>
      <p className={login.lead}>{user.email}{record ? ` · with GOLIDE since ${day(record.first_seen_at)}` : ""}</p>

      {downloadUrl && <div className={styles.notice}>
        <StartDownload href={downloadUrl}/>
        <span>Your 3D blocks download has started.</span>
        <a href={downloadUrl}>Download again</a>
      </div>}

      <h2 className={styles.heading}>Your plan: {plan}</h2>
      {plan === "Free" ? <p className={styles.empty}>Free includes the 3D kit and every workflow step. <a href="/checkout/pro"><b>Get Pro</b></a> for every prompt, the 12 packs and the video pack.</p> :
        <ul className={styles.list}>{owned.filter((e) => e.status === "active").map((e) => <li key={e.order_id + e.entitlement}>
          <span><b>{e.entitlement}</b><small>order {e.order_id}</small></span>
          <time>{e.expires_at ? `renews/ends ${day(e.expires_at)}` : "lifetime"}</time></li>)}</ul>}
      {(plan !== "Free" || owns.has("video-pack")) && <>
        <h2 className={styles.heading}>Your files and tools</h2>
        <div className={styles.actions}>
          <a className={login.continueButton} href="/api/paid/video-pack">Download the 3D video pack</a>
          {plan !== "Free" && <><a className={styles.ghost} href="/packs">12 workflow packs</a><a className={styles.ghost} href="/workflows">Workflows with every prompt</a></>}
        </div>
      </>}
      {plan === "Premium" && <>
        <h2 className={styles.heading}>Premium: this month&apos;s workflow setup</h2>
        <PremiumRequest workflows={WORKFLOWS.map((w) => ({ slug: w.slug, title: w.title }))} />
      </>}

      <h2 className={styles.heading}>Your downloads</h2>
      {downloads.length ? <ul className={styles.list}>
        {downloads.map((d) => <li key={`${d.created_at}-${d.block_id}`}>
          <span><b>3D blocks kit</b>{d.block_id && names[d.block_id] ? <small>from {names[d.block_id]}</small> : null}</span>
          <time dateTime={new Date(d.created_at).toISOString()}>{day(d.created_at)}</time>
        </li>)}
      </ul> : <p className={styles.empty}>Nothing downloaded yet.</p>}

      <div className={styles.actions}>
        <a className={login.continueButton} href="https://golidee.com/free">Free 3D blocks</a>
        <a className={styles.ghost} href="https://marketplace.golidee.com/">Marketplace</a>
      </div>
      <form action="/auth/signout" method="post" className={styles.signout}>
        <input type="hidden" name="returnTo" value="/"/>
        <button className={login.switch} type="submit">Sign out</button>
      </form>
    </section>
  </main>;
}
