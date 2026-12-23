import { env } from "cloudflare:workers";
import { getGolideUser, isAdminUser } from "../../golide-auth";
import { entitlementsFor } from "../../golide-pay";

export const dynamic = "force-dynamic";

// Studio asks this with the visitor's own cookie (golide-content-engine worker/goclip-saas.js): who are they, which GoClip
// plan is live and which GoClip payments came in. Each payment has one reference, so its credits are given once.
export async function GET() {
  const none = { headers: { "cache-control": "no-store" } };
  const user = await getGolideUser().catch(() => null);
  if (!user) return Response.json({ user: null }, none);
  const email = user.email.toLowerCase();
  const owned = await entitlementsFor(email);
  const paid = await env.DB.prepare("SELECT item, external_id, created_at FROM golide_sales WHERE email = ?1 AND lane = 'goclip' AND external_id <> '' ORDER BY created_at DESC LIMIT 200")
    .bind(email).all<{ item: string; external_id: string; created_at: number }>();
  return Response.json({
    user: { id: user.id, email, displayName: user.displayName, isAdmin: isAdminUser(user) },
    plans: owned.filter((e) => e.entitlement.startsWith("goclip-")).map((e) => ({ entitlement: e.entitlement, status: e.status, expires_at: e.expires_at })),
    payments: (paid.results || []).map((p) => ({ ref: p.external_id, offer: p.item, at: p.created_at })),
  }, none);
}
