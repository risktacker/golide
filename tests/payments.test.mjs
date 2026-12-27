// The way of the money, with a stand-in Whop and a real SQLite: node --test tests/payments.test.mjs
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { build } from "esbuild";

const raw = new DatabaseSync(":memory:");
const stmt = (sql, args = []) => ({ sql, args, bind: (...a) => stmt(sql, a),
  run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...named(sql, args)).changes) } }), first: async () => raw.prepare(sql).get(...named(sql, args)) ?? null, all: async () => ({ results: raw.prepare(sql).all(...named(sql, args)) }) });
const named = (sql, args) => /\?\d/.test(sql) ? [Object.fromEntries(args.map((v, i) => [`?${i + 1}`, v ?? null]).filter(([k]) => new RegExp(`\\${k}(?!\\d)`).test(sql)))] : args;
globalThis.__env = { WHOP_API_KEY: "k", WHOP_COMPANY_ID: "biz", WHOP_WEBHOOK_SECRET: "ws_secret", DB: { prepare: (s) => stmt(s), batch: async (all) => { raw.exec("BEGIN"); try { const r = []; for (const s of all) r.push(await s.run()); raw.exec("COMMIT"); return r; } catch (e) { raw.exec("ROLLBACK"); throw e; } } } };
const whop = []; let answer = 200;
globalThis.fetch = async (url, init) => { whop.push([init.method, String(url).split("/v1")[1], init.body]); return new Response("{}", { status: answer }); };
const out = await build({ stdin: { contents: 'export * from "./app/golide-pay"; export * from "./app/offers";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", write: false, platform: "neutral",
  plugins: [{ name: "cf", setup: (b) => { b.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: "cf", namespace: "cf" })); b.onLoad({ filter: /.*/, namespace: "cf" }, () => ({ contents: "export const env = globalThis.__env;" })); } }] });
const pay = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const DAY = 86400e3, plan = async (email) => (await pay.entitlementsFor(email)).filter((e) => e.status === "active").map((e) => e.entitlement).sort();
const sales = () => raw.prepare("SELECT COUNT(*) n FROM golide_sales").get().n, alerts = () => raw.prepare("SELECT COUNT(*) n FROM golide_outbox WHERE template='pay-alert'").get().n;
const buy = async (offer, email, p, mem) => { const o = await pay.createOrder(pay.offerById(offer), email, 0); await pay.handlePaymentSucceeded({ id: p, metadata: { order_id: o }, total: { amount: "15.00" }, membership: { id: mem } }); return o; };

test("nothing paid is nothing: Free", async () => { await pay.createOrder(pay.offerById("goclip-pro"), "a@x.com", 0); assert.deepEqual(await plan("a@x.com"), []); });
test("Starter is Starter, once, even when Whop tells it twice", async () => {
  await buy("goclip-starter", "a@x.com", "pay_1", "mem_1"); assert.deepEqual(await plan("a@x.com"), ["goclip-starter"]);
  const n = sales(); await pay.handlePaymentSucceeded({ id: "pay_1", membership_id: "mem_1" }); assert.equal(sales(), n); assert.equal(await pay.hasPlan("a@x.com", pay.offerById("goclip-starter")), true); assert.equal(whop.length, 0);
});
test("a renewal comes without its checkout and is still theirs", async () => {
  await pay.handlePaymentSucceeded({ id: "pay_2", checkout_configuration_id: null, metadata: null, total: 15, membership_id: "mem_1" });
  assert.deepEqual(await plan("a@x.com"), ["goclip-starter"]); assert.equal(raw.prepare("SELECT amount_cents c FROM golide_sales WHERE external_id='pay_2'").get().c, 1500); assert.equal(whop.length, 0, "a renewal cancels nothing");
});
test("an upgrade to Pro stops the Starter renewing and leaves its paid days", async () => {
  await buy("goclip-pro", "a@x.com", "pay_3", "mem_2"); assert.deepEqual(whop.pop(), ["PATCH", "/memberships/mem_1", '{"cancel_at_period_end":true}']); assert.deepEqual(await plan("a@x.com"), ["goclip-pro", "goclip-starter"]);
  await pay.handleMembership("membership.updated", { id: "mem_1", status: "canceling", current_period_end: new Date(Date.now() + 9 * DAY).toISOString() }); assert.equal((await plan("a@x.com")).length, 2);
  await pay.handleMembership("membership.deactivated", { id: "mem_1", status: "canceled" }); assert.deepEqual(await plan("a@x.com"), ["goclip-pro"]);
});
test("Whop refusing to stop the old plan is told to billing, the sale stands", async () => {
  await buy("goclip-starter", "b@x.com", "pay_4", "mem_3"); answer = 403; const n = alerts(); await buy("goclip-pro", "b@x.com", "pay_5", "mem_4"); answer = 200;
  assert.equal(alerts(), n + 1); assert.ok((await plan("b@x.com")).includes("goclip-pro"));
});
test("minutes and other products never touch a plan; bought once stays theirs", async () => {
  whop.length = 0; await buy("goclip-minutes-100", "a@x.com", "pay_6", "mem_5"); assert.equal(whop.length, 0);
  await pay.handleMembership("membership.updated", { id: "mem_5", status: "completed" }); assert.ok((await plan("a@x.com")).includes("goclip-minutes"));
});
test("money back closes that plan and nothing opens it again but a new payment; a part refund closes nothing", async () => {
  await pay.handleMoneyBack("refund", { id: "rf_0", amount: 5, status: "succeeded", payment: { id: "pay_3" } }); assert.ok((await plan("a@x.com")).includes("goclip-pro"));
  await pay.handleMoneyBack("refund", { id: "rf_1", amount: "15.00", status: "succeeded", payment: { id: "pay_3", membership: { id: "mem_2" } } }); assert.ok(!(await plan("a@x.com")).includes("goclip-pro"));
  await pay.handleMembership("membership.updated", { id: "mem_2", status: "active" }); assert.ok(!(await plan("a@x.com")).includes("goclip-pro"));
});
test("a payment nobody knows opens nothing and is told", async () => { const n = alerts(), s = sales(); await pay.handlePaymentSucceeded({ id: "pay_x", membership_id: "mem_x" }); assert.deepEqual([alerts(), sales()], [n + 1, s]); });
test("only Whop's own signature is let in", async () => {
  const body = "{}", ts = String(Math.floor(Date.now() / 1000)), key = await crypto.subtle.importKey("raw", new TextEncoder().encode("ws_secret"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = Buffer.from(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`m.${ts}.${body}`))).toString("base64"), ask = (s, t = ts) => pay.verifyWhopWebhook(new Request("https://x", { headers: { "webhook-id": "m", "webhook-timestamp": t, "webhook-signature": `v1,${s}` } }), body);
  assert.deepEqual([await ask(sig), await ask("nope"), await ask(sig, "1")], [true, false, false]);
});
test("the $1 trial opens a real Starter, for his test account only", async () => {
  const o = pay.offerById("goclip-starter-test"); assert.deepEqual([pay.forSale(o, "esiahkapinga3@gmail.com"), pay.forSale(o, "a@x.com")], [true, false]);
  await buy("goclip-starter-test", "esiahkapinga3@gmail.com", "pay_t", "mem_t"); assert.deepEqual(await plan("esiahkapinga3@gmail.com"), ["goclip-starter"]);
});
test("what Whop is told to take is our price, once: monthly and one time", async () => {
  const real = globalThis.fetch;
  try { for (const o of pay.OFFERS) {
    let sent; globalThis.fetch = async (_u, init) => { sent ||= JSON.parse(init.body); return new Response(JSON.stringify({ id: "ch_1" }), { status: 200 }); };
    await pay.createWhopCheckout(o, await pay.createOrder(o, "p@x.com", 0), "https://golidee.com");
    const v = sent.variant; assert.equal((v.initial_price || 0) + (v.renewal_price || 0), o.priceUsd, o.id); assert.equal(v.renewal_price || 0, o.interval === "month" ? o.priceUsd : 0);
    assert.deepEqual(v.payment_method_configuration.enabled, ["card", "apple_pay", "google_pay"]);
  } } finally { globalThis.fetch = real; }
});
test("the card field's token pays our plan with our order on it, and a refusal is said in words", async () => {
  const real = globalThis.fetch; let sent;
  try {
    globalThis.fetch = async (u, init) => { sent = [String(u).split("/v1")[1], JSON.parse(init.body)]; return new Response(JSON.stringify({ id: "pay_n", status: "open", client_secret: "cs" }), { status: 201 }); };
    const o = await pay.createOrder(pay.offerById("goclip-pro"), "n@x.com", 0), r = await pay.payWithToken("plan_1", "ctok_1", o, "n@x.com", "https://golidee.com");
    assert.deepEqual([r.ok, r.clientSecret, sent[0], sent[1].variant_id, sent[1].metadata.order_id], [true, "cs", "/payments", "plan_1", o]); assert.deepEqual(await plan("n@x.com"), [], "only the webhook opens a plan");
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "This card is not supported." } }), { status: 400 });
    assert.equal((await pay.payWithToken("plan_1", "ctok_2", o, "n@x.com", "https://golidee.com")).error, "This card is not supported.");
  } finally { globalThis.fetch = real; }
});
