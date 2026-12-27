import { handleMembership, handleMoneyBack, handlePaymentSucceeded, verifyWhopWebhook } from "../../../golide-pay";

export const dynamic = "force-dynamic";

// Whop -> GOLIDE. Signed with Standard Webhooks; anything unsigned or stale is refused.
export async function POST(request: Request) {
  const raw = await request.text();
  if (!(await verifyWhopWebhook(request, raw))) return new Response("bad signature", { status: 401 });
  const event = JSON.parse(raw) as { type?: string; data?: Record<string, unknown> };
  try {
    if (event.type === "payment.succeeded" && event.data) await handlePaymentSucceeded(event.data as never);
    else if (event.type?.startsWith("membership.") && event.data) await handleMembership(event.type, event.data as never);
    else if (event.type?.startsWith("refund.") && event.data) await handleMoneyBack("refund", event.data as never);
    else if (event.type === "dispute.created" && event.data) await handleMoneyBack("dispute", event.data as never);
  } catch (error) {
    console.error("whop webhook failed", event.type, error);
    return new Response("retry", { status: 500 }); // Whop retries
  }
  return new Response("ok");
}
