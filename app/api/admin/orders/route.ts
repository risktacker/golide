import { requireAdmin } from "../../../golide-auth";
import { confirmMomoOrder } from "../../../golide-pay";

export const dynamic = "force-dynamic";

// Owner confirms a mobile money payment (form on /admin/business). Unlocks access and records the sale.
export async function POST(request: Request) {
  await requireAdmin("/admin/business");
  const form = await request.formData();
  const ok = await confirmMomoOrder(String(form.get("order") || ""));
  return Response.redirect(new URL(`/admin/business?confirmed=${ok ? 1 : 0}#orders`, request.url), 303);
}
