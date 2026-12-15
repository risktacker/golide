import { offerById } from "../../../offers";
import { countryOf } from "../../../golide-records";
import { recordLead } from "../../../golide-growth";
import { getGolideUser } from "../../../golide-auth";
import { createMomoOrder, submitMomoRef } from "../../../golide-pay";
import { MOMO, toZmw } from "../../../contact-config";

export const dynamic = "force-dynamic";

// POST { offer } -> mobile money instructions for a new order.  POST { order, txid, phone } -> buyer says they paid.
export async function POST(request: Request) {
  const user = await getGolideUser().catch(() => null);
  if (!user) return Response.json({ ok: false, error: "Sign in first." }, { status: 401 });
  const body = await request.json().catch(() => null) as { offer?: string; order?: string; txid?: string; phone?: string } | null;
  if (body?.order) {
    const txid = String(body.txid || "").trim().slice(0, 60), phone = String(body.phone || "").trim().slice(0, 20);
    if (txid.length < 4) return Response.json({ ok: false, error: "Enter the transaction ID from the mobile money message." }, { status: 400 });
    const ok = await submitMomoRef(String(body.order), user.email, txid, phone);
    return Response.json(ok ? { ok: true } : { ok: false, error: "Order not found." }, { status: ok ? 200 : 404 });
  }
  const offer = offerById(String(body?.offer || ""));
  if (!offer) return Response.json({ ok: false, error: "Unknown item." }, { status: 404 });
  const { id: leadId } = await recordLead({ email: user.email, name: user.displayName, source: `checkout-momo/${offer.id}`, offer: offer.id, country: countryOf(request) });
  const amountZmw = toZmw(offer.priceUsd);
  const order = await createMomoOrder(offer, user.email.toLowerCase(), leadId, amountZmw);
  return Response.json({ ok: true, order, amountZmw, network: MOMO.network, number: MOMO.number, name: MOMO.name, reference: order.slice(-6).toUpperCase() });
}
