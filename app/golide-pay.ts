import { env } from "cloudflare:workers";
import { offerById, OFFERS, type Offer } from "./offers";
import { ensureGrowthTables } from "./golide-growth";

// Payments (operating plan, step 13). GOLIDE owns the catalog (offers.ts), the orders and the access; Whop only takes the
// money. Flow: /api/checkout creates an order here, then a Whop checkout configuration with an INLINE plan built from
// the offer (no dashboard packages), metadata.order_id = our order. Whop's checkout runs embedded on /checkout/<offer>.
// Whop calls /api/whop/webhook on payment.succeeded -> order paid, sale recorded, access granted, receipt queued.
//
// Configuration (set as Worker secrets; until they exist checkout shows "opens soon" and keeps the email as a lead):
//   WHOP_API_KEY        company API key (permissions: checkout_configuration:create, plan:create, access_pass:create, member:manage, member:basic:read, member:email:read)
//   WHOP_COMPANY_ID     biz_...
//   WHOP_WEBHOOK_SECRET ws_...  (webhook on https://golidee.com/api/whop/webhook, events payment.succeeded, membership.*, refund.created, refund.updated, dispute.created)

type PayEnv = { WHOP_API_KEY?: string; WHOP_COMPANY_ID?: string; WHOP_WEBHOOK_SECRET?: string; DB: D1Database };
const cfg = () => env as unknown as PayEnv;
/** Whop's name for our business: public, the card field needs it. */
export const companyId = () => cfg().WHOP_COMPANY_ID || "";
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
  ])).then(async () => {
    try { await env.DB.prepare("ALTER TABLE golide_entitlements ADD COLUMN manage_url TEXT NOT NULL DEFAULT ''").run(); } catch { /* it is there */ }
  }, (e) => { ready = null; throw e; });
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
  // Whop charges initial_price ON TOP of the first month (owner 2026-12-27: "it charges 2 dollars"): a monthly plan has none.
  const price = offer.interval === "month"
    ? { initial_price: 0, renewal_price: offer.priceUsd, billing_period: 30 }
    : { initial_price: offer.priceUsd, ...(offer.accessDays ? { expiration_days: offer.accessDays } : {}) };
  const common = { metadata: { order_id: order, offer_id: offer.id, source: "golidee.com" }, redirect_url: `${origin}/checkout/thanks?order=${order}` };
  // Card first and nothing a buyer has to ask about (owner 2026-12-27: "what is ACH?"): no US bank debit, no wallets of Whop's own.
  const cards = { payment_method_configuration: { enabled: ["card"], disabled: [], include_platform_defaults: false } };
  const shapes = (ways: object) => [
    { mode: "payment", account_id: c.WHOP_COMPANY_ID, currency: "usd", ...common,
      variant: { title: offer.name, description: offer.summary.slice(0, 250), currency: "usd", billing_type: offer.interval === "month" ? "renewal" : "one_time",
        product: { external_identifier: `golide-${offer.id}`, title: offer.name }, ...price, ...ways } },
    { mode: "payment", ...common,
      plan: { company_id: c.WHOP_COMPANY_ID, currency: "usd", plan_type: offer.interval === "month" ? "renewal" : "one_time", title: offer.name,
        product: { external_identifier: `golide-${offer.id}`, title: offer.name }, ...price, ...ways } },
  ];
  const bodies = [...shapes(cards), ...shapes({})];     // Whop refusing the short list never stops a sale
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

/** The card he typed on our page (a one-use token from Whop's card field) pays this plan. What comes back is not the end: the signed webhook opens the access. */
export async function payWithToken(plan: string, token: string, order: string, email: string, origin: string) {
  const res = await fetch(`${WHOP_API}/payments`, { method: "POST", headers: { authorization: `Bearer ${cfg().WHOP_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ account_id: cfg().WHOP_COMPANY_ID, variant_id: plan, confirmation_token: token, email, metadata: { order_id: order, source: "golidee.com" }, return_url: `${origin}/checkout/thanks?order=${order}` }) });
  const text = await res.text();
  let data: { id?: string; status?: string; client_secret?: string; error?: { message?: string } } | null = null;
  try { data = JSON.parse(text); } catch { data = null; }
  await env.DB.prepare("UPDATE golide_orders SET note = ?2 WHERE id = ?1").bind(order, `card ${res.status}: ${data?.id ? `${data.id} ${data.status || ""}` : text.slice(0, 600)}`).run();
  if (!res.ok || !data?.id) { console.error("whop payment refused", order, res.status, text.slice(0, 400)); return { ok: false as const, error: res.status < 500 && data?.error?.message ? data.error.message : "The payment did not go through. You were not charged. Try again." }; }
  return { ok: true as const, status: data.status || "", clientSecret: data.client_secret || "" };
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

// Whop has sent money as a plain number and as {amount:"50.00"}, and the membership as an id and as an object: both are read.
type Money = number | string | { amount?: string | number } | null | undefined;
const toCents = (...all: Money[]) => { for (const m of all) { const n = Number(m && typeof m === "object" ? m.amount : m ?? NaN); if (m != null && Number.isFinite(n)) return Math.round(n * 100); } return null; };
type WhopPayment = { id: string; status?: string; currency?: string; total?: Money; amount_charged?: Money; metadata?: Record<string, string> | null; customer_email?: string | null;
  membership_id?: string | null; membership?: { id?: string } | null; checkout_configuration_id?: string | null };

/** Something about money that a person must look at: it is emailed to billing@, never lost in a log. */
async function payAlert(what: string, detail: string) {
  console.error("payments:", what, detail);
  await env.DB.prepare("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES ('billing@golidee.com', 'pay-alert', ?1, ?2, ?2)").bind(JSON.stringify({ what, detail: detail.slice(0, 600) }), Date.now()).run();
}

// One plan at a time (owner 2026-12-27: Free is Free, Starter is Starter, Pro is Pro): the plan somebody had stops renewing when they buy
// another, and keeps running to the end of what they paid for.
const PLAN_ENTITLEMENTS = OFFERS.filter((o) => o.lane === "goclip" && o.interval === "month").map((o) => o.entitlement);
async function stopRenewing(membership: string) {
  const res = await fetch(`${WHOP_API}/memberships/${encodeURIComponent(membership)}`, { method: "PATCH", headers: { authorization: `Bearer ${cfg().WHOP_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ cancel_at_period_end: true }) });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
}
// Whop's own page where a buyer changes the card or cancels: asked for once, shown in GoClip's Plan and payments. Without it the page says how instead.
async function keepManageLink(membership: string) {
  try {
    const res = await fetch(`${WHOP_API}/memberships/${encodeURIComponent(membership)}`, { headers: { authorization: `Bearer ${cfg().WHOP_API_KEY}` } });
    const url = res.ok ? String((await res.json() as { manage_url?: string }).manage_url || "") : "";
    if (/^https:\/\/([a-z0-9-]+\.)*whop\.com\//.test(url)) await env.DB.prepare("UPDATE golide_entitlements SET manage_url = ?2 WHERE whop_membership_id = ?1").bind(membership, url).run();
  } catch (e) { console.error("whop manage link", e); }
}
async function endOtherPlans(email: string, entitlement: string, keep: string) {
  if (!PLAN_ENTITLEMENTS.includes(entitlement)) return;
  if (!keep) return payAlert("A GoClip plan was paid without a Whop membership: check it renews", `${email}, ${entitlement}`);
  const marks = PLAN_ENTITLEMENTS.map((_, i) => `?${i + 3}`).join(",");
  const others = await env.DB.prepare(`SELECT DISTINCT whop_membership_id AS id FROM golide_entitlements WHERE email = ?1 AND status = 'active' AND whop_membership_id NOT IN ('', ?2) AND entitlement IN (${marks})`)
    .bind(email, keep, ...PLAN_ENTITLEMENTS).all<{ id: string }>();
  for (const { id } of others.results || []) {
    try { await stopRenewing(id); }
    catch (e) { await payAlert("A customer has two GoClip plans: stop the old one in Whop", `${email}, membership ${id}. Whop answered: ${String(e)}`); }
  }
}

// Marks an order paid and does everything that follows: sale, access, receipt, lead status. Used by the Whop webhook
// and by the owner's mobile money confirmation.
export async function fulfilOrder(order: { id: string; offer_id: string; email: string; amount_cents: number }, pay: { ref: string; cents: number; currency: string; source: string; membershipId?: string }) {
  await ensureTables();
  const offer = offerById(order.offer_id);
  const now = Date.now();
  const email = order.email.toLowerCase();
  const expires = offer?.interval === "month" ? now + 31 * 86400000 : offer?.accessDays ? now + offer.accessDays * 86400000 : null;
  await env.DB.batch([
    env.DB.prepare("UPDATE golide_orders SET status = 'paid', paid_at = COALESCE(paid_at, ?2), whop_payment_id = ?3, whop_membership_id = COALESCE(NULLIF(?4, ''), whop_membership_id) WHERE id = ?1")
      .bind(order.id, now, pay.ref, pay.membershipId || ""),
    // one sale per payment: the same payment told twice at once breaks here and the whole batch is undone
    env.DB.prepare("INSERT INTO golide_sales (lane, item, amount_cents, currency, email, source, external_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)")
      .bind(offer?.lane || "product", order.offer_id, pay.cents, pay.currency.toUpperCase(), email, pay.source, pay.ref, now),
    // a renewal carries the same access on, a first payment opens it
    env.DB.prepare("UPDATE golide_entitlements SET status = 'active', expires_at = MAX(COALESCE(expires_at, 0), ?3), updated_at = ?4 WHERE ?1 <> '' AND whop_membership_id = ?1 AND entitlement = ?2 AND ?3 IS NOT NULL")
      .bind(pay.membershipId || "", offer?.entitlement || order.offer_id, expires, now),
    env.DB.prepare(`INSERT INTO golide_entitlements (email, entitlement, order_id, whop_membership_id, expires_at, created_at, updated_at) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?6
      WHERE ?4 = '' OR NOT EXISTS (SELECT 1 FROM golide_entitlements WHERE whop_membership_id = ?4 AND entitlement = ?2)`)
      .bind(email, offer?.entitlement || order.offer_id, order.id, pay.membershipId || "", expires, now),
    env.DB.prepare("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES (?1, 'receipt', ?2, ?3, ?3)")
      .bind(email, JSON.stringify({ order: order.id, offer: order.offer_id, amount_cents: pay.cents, paid: now }), now),
    env.DB.prepare("UPDATE golide_leads SET status = 'buyer', score = score + 50, updated_at = ?2 WHERE email = ?1").bind(email, now),
  ]);
}

export async function handlePaymentSucceeded(p: WhopPayment) {
  await ensureTables();
  if (!p?.id) return { ok: false, reason: "no payment" };
  if (await env.DB.prepare("SELECT 1 FROM golide_sales WHERE external_id = ?1").bind(p.id).first()) return { ok: true };      // told before
  const member = p.membership_id || p.membership?.id || "";
  let order = p.metadata?.order_id ? await getOrder(p.metadata.order_id) : null;
  if (!order && p.checkout_configuration_id) order = await env.DB.prepare("SELECT * FROM golide_orders WHERE whop_checkout_id = ?1").bind(p.checkout_configuration_id).first();
  // a renewal comes without its checkout: it belongs to the order that opened this membership
  if (!order && member) order = await env.DB.prepare("SELECT * FROM golide_orders WHERE whop_membership_id = ?1 ORDER BY created_at DESC LIMIT 1").bind(member).first();
  if (!order) { await payAlert("A payment came in that matches no order", `Whop payment ${p.id}, membership ${member || "none"}, ${p.customer_email || "no email"}`); return { ok: false, reason: "no matching order" }; }
  const first = order.status !== "paid", email = (order.email || p.customer_email || "").toLowerCase();
  await fulfilOrder({ ...order, email }, { ref: p.id, cents: toCents(p.total, p.amount_charged) ?? order.amount_cents, currency: p.currency || "usd", source: "whop", membershipId: member });
  const took = toCents(p.total, p.amount_charged);
  if (took && (p.currency || "usd") === "usd" && took > order.amount_cents) await payAlert("A customer was charged more than our price", `${email}, ${order.offer_id}: ${took / 100} instead of ${order.amount_cents / 100} dollars, payment ${p.id}`);
  if (member) await keepManageLink(member);
  if (first) await endOtherPlans(email, offerById(order.offer_id)?.entitlement || "", member);
  return { ok: true };
}

// Money given back (a full refund) or taken back by the bank (a dispute): the access of that payment ends, its minutes go, nothing renews.
// A part refund changes no access. The books keep it as a sale below zero.
export async function handleMoneyBack(kind: "refund" | "dispute", d: { id: string; status?: string; amount?: Money; currency?: string; payment_id?: string | null; payment?: { id?: string; membership?: { id?: string } | null } | null }) {
  await ensureTables();
  const pay = d.payment?.id || d.payment_id || "";
  if (kind === "refund" && d.status && d.status !== "succeeded") return;
  const sale = pay ? await env.DB.prepare("SELECT lane, item, amount_cents, currency, email FROM golide_sales WHERE external_id = ?1").bind(pay).first<{ lane: string; item: string; amount_cents: number; currency: string; email: string }>() : null;
  if (!sale) { await payAlert(`A ${kind} came in for a payment we do not know`, `${kind} ${d.id}, payment ${pay || "none"}`); return; }
  const cents = toCents(d.amount) ?? sale.amount_cents, whole = kind === "dispute" || cents >= sale.amount_cents, ref = whole ? `back:${pay}` : `part:${d.id}`;
  if (await env.DB.prepare("SELECT 1 FROM golide_sales WHERE external_id = ?1").bind(ref).first()) return;
  const order = await env.DB.prepare("SELECT id, whop_membership_id FROM golide_orders WHERE whop_payment_id = ?1").bind(pay).first<{ id: string; whop_membership_id: string }>();
  const member = d.payment?.membership?.id || order?.whop_membership_id || "";
  await env.DB.batch([
    env.DB.prepare("INSERT INTO golide_sales (lane, item, amount_cents, currency, email, source, external_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)")
      .bind(sale.lane, sale.item, -Math.min(cents, sale.amount_cents), sale.currency, sale.email, kind, ref, Date.now()),
    ...(whole ? [env.DB.prepare("UPDATE golide_entitlements SET status = 'ended', updated_at = ?3 WHERE (?1 <> '' AND whop_membership_id = ?1) OR (?2 <> '' AND order_id = ?2)").bind(member, order?.id || "", Date.now())] : []),
  ]);
  if (whole && member && offerById(sale.item)?.interval === "month") {
    try { await stopRenewing(member); } catch (e) { await payAlert(`After a ${kind}, check that this plan does not renew`, `${sale.email}, membership ${member}. Whop answered: ${String(e)}`); }
  }
  if (kind === "dispute") await payAlert("A customer disputed a payment at their bank: answer it in Whop", `${sale.email}, ${sale.item}, payment ${pay}`);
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

// Renewals and cancellations keep access in step with Whop. "canceling" = it will not renew but is paid to its last day; "completed" = bought once
// and theirs. Both keep the access.
const LIVE = ["active", "trialing", "past_due", "canceling", "completed"], OVER = ["canceled", "expired", "unresolved"];
export async function handleMembership(type: string, m: { id: string; status?: string; current_period_end?: string | number | null; renewal_period_end?: string | number | null; expires_at?: string | number | null; manage_url?: string | null }) {
  await ensureTables();
  const toMs = (v: unknown) => (v == null ? null : typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : Date.parse(String(v)) || null);
  const end = toMs(m.current_period_end) ?? toMs(m.renewal_period_end) ?? toMs(m.expires_at);
  const over = OVER.includes(m.status || "") || (type === "membership.deactivated" && !LIVE.includes(m.status || "")), live = LIVE.includes(m.status || "");
  if (!over && !live) return;                  // a draft or a word we do not know changes nothing
  const manage = /^https:\/\/([a-z0-9-]+\.)*whop\.com\//.test(m.manage_url || "") ? m.manage_url! : "";
  // money that went back stays closed: only a new payment opens it again
  await env.DB.prepare(`UPDATE golide_entitlements SET status = CASE WHEN ?2 = 'ended' OR status = 'ended' THEN 'ended' ELSE 'active' END, expires_at = COALESCE(?3, expires_at), manage_url = CASE WHEN ?5 <> '' THEN ?5 ELSE manage_url END, updated_at = ?4 WHERE whop_membership_id = ?1`)
    .bind(m.id, over ? "ended" : "active", end, Date.now(), manage).run();
}

/** The plan somebody already has and pays for, so it is not sold to them twice. */
export async function hasPlan(email: string, offer: Offer) {
  if (!PLAN_ENTITLEMENTS.includes(offer.entitlement)) return false;
  return (await entitlementsFor(email)).some((e) => e.entitlement === offer.entitlement && e.status === "active" && !!e.expires_at && e.expires_at > Date.now());
}

export async function entitlementsFor(email: string) {
  if (!email) return [];
  await ensureTables();
  const r = await env.DB.prepare("SELECT entitlement, expires_at, status, order_id, created_at, manage_url FROM golide_entitlements WHERE email = ?1 ORDER BY created_at DESC")
    .bind(email.toLowerCase()).all<{ entitlement: string; expires_at: number | null; status: string; order_id: string; created_at: number; manage_url: string }>();
  return r.results || [];
}

export async function hasEntitlement(email: string, entitlement: string) {
  const now = Date.now();
  return (await entitlementsFor(email)).some((e) => e.status === "active" && (e.entitlement === entitlement || e.entitlement === "premium" || (e.entitlement === "pro" && entitlement !== "premium")) && (!e.expires_at || e.expires_at > now));
}
