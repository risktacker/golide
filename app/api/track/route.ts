import { getGolideUser } from "../../golide-auth";
import { countryOf, recordEvent } from "../../golide-records";

export const dynamic = "force-dynamic";

// Page views and block plays from page-tracker.tsx / the block cards. No cookies: the visitor id is a hash of
// ip + browser + Lusaka day. Crawlers and preview bots are dropped.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|curl|wget|python|axios/i;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function hash(text: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const kind = body?.kind === "play" ? "play" : body?.kind === "view" ? "view" : "";
  if (!kind) return new Response(null, { status: 400 });

  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "";
  const day = new Date(Date.now() + 2 * 3600000).toISOString().slice(0, 10);
  let referrer = clean(body?.referrer, 300);
  try { const r = new URL(referrer); referrer = r.hostname.endsWith("golidee.com") ? "" : r.hostname; } catch { referrer = ""; }
  const user = await getGolideUser();
  await recordEvent({
    kind, host: clean(body?.host, 80).toLowerCase(), path: clean(body?.path, 200),
    blockId: /^[a-z0-9-]{1,60}$/.test(clean(body?.block, 60)) ? clean(body?.block, 60) : "",
    referrer, visitor: await hash(`${ip}|${ua}|${day}|golide-visits`), userId: user?.id || "", country: countryOf(request),
  });
  return new Response(null, { status: 204 });
}
