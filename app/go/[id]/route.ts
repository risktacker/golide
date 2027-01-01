import { cookies } from "next/headers";
import { toolById } from "../../ai/data";
import { countryOf, recordEvent } from "../../golide-records";
import { LEAD_COOKIE, affiliateUrl, bumpLeadForClick } from "../../golide-growth";

export const dynamic = "force-dynamic";

// /go/<tool>?src=<page>: every "Get the tool" button on the site. Logs the click (kind 'outbound', which tool, which
// page) and sends the visitor on: the approved affiliate link from golide_affiliates first, the tool's own ref next,
// the plain website last. Unknown tools go back to the directory.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|curl|wget|python|axios/i;

async function hash(text: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = toolById(id);
  const url = new URL(request.url);
  if (!tool) {        // a tool we no longer list (OpusClip, owner 1 Jan 2027): a partner link already shared still goes there
    const old = /^[a-z0-9-]{1,40}$/.test(id) ? await affiliateUrl(id).catch(() => null) : null;
    return old ? new Response(null, { status: 302, headers: { location: old, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } }) : Response.redirect(new URL("/ai-tools", url), 302);
  }

  const target = (await affiliateUrl(tool.id).catch(() => null)) || tool.ref || tool.url;
  const ua = request.headers.get("user-agent") || "";
  if (ua && !BOT.test(ua)) {
    const src = (url.searchParams.get("src") || "").replace(/[^a-z0-9/_-]/gi, "").slice(0, 120);
    const ip = request.headers.get("cf-connecting-ip") || "";
    const day = new Date(Date.now() + 2 * 3600000).toISOString().slice(0, 10);
    const leadId = Number((await cookies()).get(LEAD_COOKIE)?.value || 0);
    await Promise.all([
      recordEvent({ kind: "outbound", host: url.hostname, path: src, blockId: tool.id, referrer: "", visitor: await hash(`${ip}|${ua}|${day}|golide-visits`), userId: leadId ? `lead:${leadId}` : "", country: countryOf(request) }),
      bumpLeadForClick(leadId, tool.id),
    ]).catch(() => undefined);
  }
  return new Response(null, { status: 302, headers: { location: target, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
}
