import { env } from "cloudflare:workers";
import { getGolideUser, loginPath } from "../../../golide-auth";
import { cookies } from "next/headers";
import { countryOf, recordDownload } from "../../../golide-records";
import { LEAD_COOKIE, leadExists } from "../../../golide-growth";

export const dynamic = "force-dynamic";

// The free 3D kit, behind a free account (owner 2026-12-01). Signed in: the zip comes straight back and the download is
// recorded (who, which block page it was taken from, when). Not signed in: off to sign-in, which returns to /account,
// where the download starts and the person sees what they have taken.
const KIT_PATH = "/free/golide-3d-blocks.zip";
const KIT_ITEM = "3d-kit";

function clean(value: string | null, max = 60) {
  const v = (value || "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]*$/.test(v) ? v.slice(0, max) : "";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const block = clean(url.searchParams.get("block"));
  const source = clean(url.searchParams.get("from"), 30);
  // Email unlock (15 Dec): a lead cookie is enough; an account still works. Neither: back to /free to give an email.
  const account = await getGolideUser();
  const leadId = Number((await cookies()).get(LEAD_COOKIE)?.value || 0);
  const isLead = !account && leadId > 0 && await leadExists(leadId).catch(() => false);
  if (!account && !isLead) {
    void loginPath;
    return Response.redirect(new URL(`/free?unlock=1${block ? `&block=${encodeURIComponent(block)}` : ""}#get`, request.url), 302);
  }
  const user = account || { id: `lead:${leadId}`, email: "" };

  // ASSETS.fetch reads the static file directly; the worker's gate on KIT_PATH (run_worker_first) is not re-entered.
  const asset = await env.ASSETS.fetch(new Request(new URL(KIT_PATH, request.url)));
  if (!asset.ok || !asset.body) return new Response("The 3D kit is missing from this deploy.", { status: 502 });

  await recordDownload(user, KIT_ITEM, block, source, countryOf(request));
  const headers = new Headers();
  headers.set("content-type", "application/zip");
  headers.set("content-disposition", 'attachment; filename="golide-3d-blocks.zip"');
  headers.set("cache-control", "private, no-store");
  const length = asset.headers.get("content-length");
  if (length) headers.set("content-length", length);
  return new Response(asset.body, { status: 200, headers });
}
