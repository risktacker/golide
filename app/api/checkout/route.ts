import { cookies } from "next/headers";
import { offerById } from "../../offers";
import { countryOf } from "../../golide-records";
import { LEAD_COOKIE, isEmail, recordLead } from "../../golide-growth";
import { createOrder, createWhopCheckout, paymentsConfigured } from "../../golide-pay";

export const dynamic = "force-dynamic";

// POST { offer, email, note? } -> our order + a Whop checkout built from our price list.
// Before Whop keys are set: the email is kept as a lead tagged with the offer, and the page says checkout opens soon.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { offer?: string; email?: string; note?: string; website?: string } | null;
  const offer = offerById(String(body?.offer || ""));
  const email = String(body?.email || "").trim().toLowerCase();
  if (!offer) return Response.json({ ok: false, error: "Unknown item." }, { status: 404 });
  if (body?.website) return Response.json({ ok: false, error: "Try again." }, { status: 400 });
  if (!isEmail(email)) return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });

  const { id: leadId } = await recordLead({ email, need: String(body?.note || "").slice(0, 500), source: `checkout/${offer.id}`, offer: offer.id, country: countryOf(request) });
  (await cookies()).set(LEAD_COOKIE, String(leadId), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 31536000, domain: ".golidee.com" });
  if (!paymentsConfigured()) return Response.json({ ok: true, ready: false });

  const order = await createOrder(offer, email, leadId);
  try {
    const checkout = await createWhopCheckout(offer, order, new URL(request.url).origin);
    return Response.json({ ok: true, ready: true, order, checkoutId: checkout.id, purchaseUrl: checkout.purchaseUrl });
  } catch (error) {
    console.error("whop checkout failed", order, error);
    return Response.json({ ok: false, error: "Checkout could not start. Try again in a minute." }, { status: 502 });
  }
}
