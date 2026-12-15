import { env } from "cloudflare:workers";
import { offerById, type Offer } from "./offers";
import { ensureGrowthTables } from "./golide-growth";

// Payments (operating plan, step 13). GOLIDE owns the catalog (offers.ts), the orders and the access; Whop only takes the
// money. Flow: /api/checkout creates an order here, then a Whop checkout configuration with an INLINE plan built from
// the offer (no dashboard packages), metadata.order_id = our order. Whop's checkout runs embedded on /checkout/<offer>.
// Whop calls /api/whop/webhook on payment.succeeded -> order paid, sale recorded, access granted, receipt queued.
//
// Configuration (set as Worker secrets; until they exist checkout shows "opens soon" and keeps the email as a lead):
//   WHOP_API_KEY        company API key (permissions: checkout_configuration:create, plan:create, access_pass:create)
//   WHOP_COMPANY_ID     biz_...
//   WHOP_WEBHOOK_SECRET ws_...  (webhook on https://golidee.com/api/whop/webhook, events payment.succeeded + membership.*)

type PayEnv = { WHOP_API_KEY?: string; WHOP_COMPANY_ID?: string; WHOP_WEBHOOK_SECRET?: string; DB: D1Database };
const cfg = () => env as unknown as PayEnv;
export const paymentsConfigured = () => !!(cfg().WHOP_API_KEY && cfg().WHOP_COMPANY_ID);
const WHOP_API = "https://api.whop.com/api/v1";

let ready: Promise<void> | null = null;
function ensureTables() {
  ready ??= ensureGrowthTables().then(() => env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_orders (
      id TEXT PRIMARY KEY NOT NULL,
      offer_id TEXT NOT NULL,
      email TEXT NOT NULL,
      lead_id INTEGER NOT NULL DEFAULT 0,
      amount_cents INTEGER NOT NULL,
      interval TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      whop_checkout_id TEXT NOT NULL DEFAULT '',
      whop_payment_id TEXT NOT NULL DEFAULT '',
      whop_membership_id TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      paid_at INTEGER
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_orders_email ON golide_orders (email)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_entitlements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      entitlement TEXT NOT NULL,
      order_id TEXT NOT NULL,
      whop_membership_id TEXT NOT NULL DEFAULT '',
      expires_at INTEGER,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS golide_entitlements_email ON golide_entitlements (email, entitlement)"),
  ])).then(() => undefined, (e) => { ready = null; throw e; });
  return ready;
}

function orderId() {
  const b = crypto.getRandomValues(new Uint8Array(9));
  return "ord_" + Array.from(b).map((x) => x.toString(36).padStart(2, "0")).join("").slice(0, 14);
}

export async function createOrder(offer: Offer, email: string, leadId: number) {
  await ensureTables();
  const id = orderId();
  await env.DB.prepare("INSERT INTO golide_orders (id, offer_id, email, lead_id, amount_cents, interval, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)")
    .bind(id, offer.id, email, leadId, Math.round(offer.priceUsd * 100), offer.interval, Date.now()).run();
  return id;
}

// Whop checkout configuration with an inline price built from our offer. Whop's current API calls the inline price a
// `variant` (with account_id); the older API called it `plan` (with company_id). Try current first, then the older shape.
// Whop's error text is saved on the order (note) so a failed checkout can be read in D1.
export async function createWhopCheckout(offer: Offer, order: string, origin: string): Promise<{ id: string; purchaseUrl: string; planId: string }> {
  const c = cfg();
  const price = offer.interval === "month"
    ? { initial_price: offer.priceUsd, renewal_price: offer.priceUsd, billing_period: 30 }
    : { initial_price: offer.priceUsd, ...(offer.accessDays ? { expiration_days: offer.accessDays } : {}) };
  const common = { metadata: { order_id: order, offer_id: offer.id, source: "golidee.com" }, redirect_url: `${origin}/checkout/thanks?order=${order}` };
  const bodies = [
    { mode: "payment", account_id: c.WHOP_COMPANY_ID, currency: "usd", ...common,
      variant: { title: offer.name, description: offer.summary.slice(0, 250), currency: "usd", billing_type: offer.interval === "month" ? "renewal" : "one_time",
        product: { external_identifier: `golide-${offer.id}`, title: offer.name }, ...price } },
    { mode: "payment", ...common,
      plan: { company_id: c.WHOP_COMPANY_ID, currency: "usd", plan_type: offer.interval === "month" ? "renewal" : "one_time", title: offer.name,
        product: { external_identifier: `golide-${offer.id}`, title: offer.name }, ...price } },
  ];
  const errors: string[] = [];
  for (const body of bodies) {
    const res = await fetch(`${WHOP_API}/checkout_configurations`, {
      method: "POST", headers: { authorization: `Bearer ${c.WHOP_API_KEY}`, "content-type": "application/json" }, body: JSON.stringify(body),
    });
    const text = await res.text();
    let data: { id?: string; purchase_url?: string; plan?: { id?: string } | null; variant?: { id?: string } | null; plan_id?: string; variant_id?: string } | null = null;
    try { data = JSON.parse(text); } catch { data = null; }
    if (res.ok && data?.id) {
      await env.DB.prepare("UPDATE golide_orders SET whop_checkout_id = ?2, note = ?3 WHERE id = ?1").bind(order, data.id, `ok: ${text.slice(0, 850)}`).run();
      const purchaseUrl = data.purchase_url?.startsWith("http") ? data.purchase_url : `https://whop.com${data.purchase_url || `/checkout/${data.id}/`}`;
      const planId = data.plan?.id || data.variant?.id || data.plan_id || data.variant_id || "";
      return { id: data.id, purchaseUrl, planId };
    }
    errors.push(`${"variant" in body ? "variant" : "plan"} ${res.status}: ${text.slice(0, 400)}`);
  }
  await env.DB.prepare("UPDATE golide_orders SET note = ?2 WHERE id = ?1").bind(order, errors.join(" | ").slice(0, 900)).run();
  throw new Error(errors.join(" | "));
}

export async function getOrder(id: string) {
  await ensureTables();
  return env.DB.prepare("SELECT * FROM golide_orders WHERE id = ?1").bind(id).first<{ id: string; offer_id: string; email: string; status: string; amount_cents: number; interval: string; lead_id: number }>();
}

// Standard Webhooks, as Whop documents it: HMAC-SHA256 over "{id}.{timestamp}.{body}", key = UTF-8 bytes of the whole ws_ secret.
export async function verifyWhopWebhook(request: Request, body: string): Promise<boolean> {
  const secret = cfg().WHOP_WEBHOOK_SECRET;
  const id = request.headers.get("webhook-id"), ts = request.headers.get("webhook-timestamp"), sig = request.headers.get("webhook-signature");
  if (!secret || !id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
  const expected = btoa(String.fromCharCode(...mac));
  return sig.split(" ").some((part) => part.split(",")[1] === expected);
}

type WhopPayment = { id: string; status?: string; currency?: string; total?: { amount?: string }; amount_charged?: { amount?: string };
  metadata?: Record<string, string> | null; customer_email?: string | null; membership_id?: string | null; checkout_configuration_id?: string | null };

// Marks an order paid and does everything that follows: sale, access, receipt, lead status. Used by the Whop webhook
// and by the owner's mobile money confirmation.
export async function fulfilOrder(order: { id: string; offer_id: string; email: string; amount_cents: number }, pay: { ref: string; cents: number; currency: string; source: string; membershipId?: string }) {
  await ensureTables();
  const offer = offerById(order.offer_id);
  const now = Date.now();
  const email = order.email.toLowerCase();
  const expires = offer?.interval === "month" ? now + 31 * 86400000 : offer?.accessDays ? now + offer.accessDays * 86400000 : null;
  await env.DB.batch([
    env.DB.prepare("UPDATE golide_orders SET status = 'paid', paid_at = COALESCE(paid_at, ?2), whop_payment_id = ?3, whop_membership_id = ?4 WHERE id = ?1")
      .bind(order.id, now, pay.ref, pay.membershipId || ""),
    env.DB.prepare("INSERT OR IGNORE INTO golide_sales (lane, item, amount_cents, currency, email, source, external_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)")
      .bind(offer?.lane || "product", order.offer_id, pay.cents, pay.currency.toUpperCase(), email, pay.source, pay.ref, now),
    env.DB.prepare("INSERT INTO golide_entitlements (email, entitlement, order_id, whop_membership_id, expires_at, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6)")
      .bind(email, offer?.entitlement || order.offer_id, order.id, pay.membershipId || "", expires, now),
    env.DB.prepare("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES (?1, 'receipt', ?2, ?3, ?3)")
      .bind(email, JSON.stringify({ order: order.id, offer: order.offer_id, amount_cents: pay.cents }), now),
    env.DB.prepare("UPDATE golide_leads SET status = 'buyer', score = score + 50, updated_at = ?2 WHERE email = ?1").bind(email, now),
  ]);
}

export async function handlePaymentSucceeded(p: WhopPayment) {
  await ensureTables();
  let order = p.metadata?.order_id ? await getOrder(p.metadata.order_id) : null;
  if (!order && p.checkout_configuration_id) {
    order = await env.DB.prepare("SELECT * FROM golide_orders WHERE whop_checkout_id = ?1").bind(p.checkout_configuration_id).first();
  }
  if (!order) return { ok: false, reason: "no matching order" };
  if (!order.email && p.customer_email) order.email = p.customer_email;
  const cents = Math.round(Number(p.amount_charged?.amount || p.total?.amount || order.amount_cents / 100) * 100);
  await fulfilOrder(order, { ref: p.id, cents, currency: p.currency || "usd", source: "whop", membershipId: p.membership_id || "" });
  return { ok: true };
}

// Mobile money: order waits for the buyer's transaction ID, then for the owner's confirmation.
export async function createMomoOrder(offer: Offer, email: string, leadId: number, amountZmw: number) {
  const id = await createOrder(offer, email, leadId);
  await env.DB.prepare("UPDATE golide_orders SET status = 'awaiting_momo', note = ?2 WHERE id = ?1").bind(id, `momo: K${amountZmw}`).run();
  return id;
}
export async function submitMomoRef(orderId: string, email: string, txid: string, phone: string) {
  await ensureTables();
  const r = await env.DB.prepare("UPDATE golide_orders SET status = 'momo_submitted', note = note || ?3 WHERE id = ?1 AND email = ?2 AND status IN ('awaiting_momo', 'momo_submitted')")
    .bind(orderId, email.toLowerCase(), ` | txid ${txid} from ${phone}`).run();
  return (r.meta?.changes || 0) > 0;
}
export async function confirmMomoOrder(orderId: string) {
  const order = await getOrder(orderId);
  if (!order || order.status === "paid") return false;
  await fulfilOrder(order, { ref: `momo-${orderId}`, cents: order.amount_cents, currency: "usd", source: "mobile-money" });
  return true;
}

// Renewals and cancellations keep access in step with Whop.
export async function handleMembership(m: { id: string; status?: string; current_period_end?: string | number | null; expires_at?: string | number | null }) {
  await ensureTables();
  const toMs = (v: unknown) => (v == null ? null : typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(String(v)) || null);
  const end = toMs(m.current_period_end) ?? toMs(m.expires_at);
  const live = ["active", "trialing", "past_due"].includes(m.status || "");
  await env.DB.prepare("UPDATE golide_entitlements SET status = ?2, expires_at = COALESCE(?3, expires_at), updated_at = ?4 WHERE whop_membership_id = ?1")
    .bind(m.id, live ? "active" : "ended", end, Date.now()).run();
}

export async function entitlementsFor(email: string) {
  if (!email) return [];
  await ensureTables();
  const r = await env.DB.prepare("SELECT entitlement, expires_at, status, order_id, created_at FROM golide_entitlements WHERE email = ?1 ORDER BY created_at DESC")
    .bind(email.toLowerCase()).all<{ entitlement: string; expires_at: number | null; status: string; order_id: string; created_at: number }>();
  return r.results || [];
}

export async function hasEntitlement(email: string, entitlement: string) {
  const now = Date.now();
  return (await entitlementsFor(email)).some((e) => e.status === "active" && (e.entitlement === entitlement || e.entitlement === "premium" || (e.entitlement === "pro" && entitlement !== "premium")) && (!e.expires_at || e.expires_at > now));
}
