import { offerById } from "../../offers";
import { countryOf } from "../../golide-records";
import { recordLead } from "../../golide-growth";
import { getGolideUser } from "../../golide-auth";
import { goclipMode } from "../../golide-goclip";
import { createOrder, createWhopCheckout, forSale, hasPlan, payWithToken, paymentsConfigured } from "../../golide-pay";

export const dynamic = "force-dynamic";

// POST { offer, note?, token? } from a signed-in buyer -> our order + a Whop checkout built from GOLIDE's price list (offers.ts).
// The account email is the buyer email, so what they pay for unlocks on the account they are signed in with.
export async function POST(request: Request) {
  const user = await getGolideUser().catch(() => null);
  if (!user) return Response.json({ ok: false, error: "Sign in first.", signIn: true }, { status: 401 });
  const body = await request.json().catch(() => null) as { offer?: string; note?: string; token?: string } | null;
  const token = /^ctok_[\w-]{4,200}$/.test(String(body?.token || "")) ? String(body!.token) : "";
  const offer = offerById(String(body?.offer || ""));
  if (!offer || !forSale(offer, user.email)) return Response.json({ ok: false, error: "Unknown item." }, { status: 404 });

  const email = user.email.toLowerCase();
  const { id: leadId } = await recordLead({ email, name: user.displayName, need: String(body?.note || "").slice(0, 500), source: `checkout/${offer.id}`, offer: offer.id, country: countryOf(request) });
  // GoClip is sold only while it is open (or to someone already invited); until then the email is kept as a lead
  if (offer.lane === "goclip" && !(await goclipMode(request.headers.get("cookie") || "")).enter) return Response.json({ ok: true, ready: false });
  if (await hasPlan(email, offer)) return Response.json({ ok: false, error: `You already have ${offer.name}. For more minutes, get the 100 minute pack.` }, { status: 409 });
  if (!paymentsConfigured()) return Response.json({ ok: true, ready: false });

  const order = await createOrder(offer, email, leadId);
  try {
    const checkout = await createWhopCheckout(offer, order, new URL(request.url).origin);
    if (token) {
      const paid = await payWithToken(checkout.planId, token, order, email, new URL(request.url).origin);
      return Response.json(paid.ok ? { ok: true, ready: true, order, status: paid.status, clientSecret: paid.clientSecret } : { ok: false, error: paid.error }, { status: paid.ok ? 200 : 402 });
    }
    return Response.json({ ok: true, ready: true, order, email, checkoutId: checkout.id, planId: checkout.planId, purchaseUrl: checkout.purchaseUrl });
  } catch (error) {
    console.error("whop checkout failed", order, error);
    return Response.json({ ok: false, error: "Checkout could not start. Try again in a minute." }, { status: 502 });
  }
}
