import { env } from "cloudflare:workers";
import { getAccess } from "../../../access";
import { getGolideUser, loginPath } from "../../../golide-auth";
import { recordDownload, countryOf } from "../../../golide-records";

export const dynamic = "force-dynamic";

// Paid downloads from the private R2 bucket. Each item says which entitlement opens it (Pro and Premium open everything).
const ITEMS: Record<string, { key: string; file: string; opens: string[] }> = {
  "video-pack": { key: "golide-3d-icon-video-pack.zip", file: "GOLIDE-3D-icon-video-pack.zip", opens: ["video-pack", "pro", "premium"] },
};

export async function GET(request: Request, { params }: { params: Promise<{ item: string }> }) {
  const { item } = await params;
  const def = ITEMS[item];
  if (!def) return new Response("Not found", { status: 404 });
  const user = await getGolideUser().catch(() => null);
  if (!user) return Response.redirect(new URL(loginPath(`/api/paid/${item}`), request.url), 302);
  const { owns, tier } = await getAccess();
  if (!(tier === "premium" || def.opens.some((e) => owns.has(e)))) return Response.redirect(new URL(`/checkout/${item}`, request.url), 302);
  const bucket = (env as unknown as { PAID?: R2Bucket }).PAID;
  const obj = bucket ? await bucket.get(def.key) : null;
  if (!obj) return new Response("This file is being prepared. Try again in a few minutes or email support@golidee.com.", { status: 503 });
  await recordDownload(user, item, "", "paid", countryOf(request)).catch(() => undefined);
  return new Response(obj.body, { headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${def.file}"`, "cache-control": "private, no-store" } });
}
