// GoClip's emails: queued once, worded by plan, a receipt always finds room. node --test tests/goclip-mail.test.mjs
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { build } from "esbuild";

const raw = new DatabaseSync(":memory:");
raw.exec(`CREATE TABLE golide_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, to_email TEXT, template TEXT, payload TEXT, status TEXT DEFAULT 'queued', send_after INTEGER, created_at INTEGER, sent_at INTEGER, error TEXT);
  CREATE TABLE golide_leads (email TEXT, status TEXT, name TEXT, offer TEXT, first_source TEXT, created_at INTEGER); CREATE TABLE golide_newsletter (email TEXT, status TEXT);`);
const args = (sql, a) => [Object.fromEntries(a.map((v, i) => [`?${i + 1}`, v]).filter(([k]) => new RegExp(`\\${k}(?!\\d)`).test(sql)))];
const stmt = (sql, a = []) => ({ bind: (...b) => stmt(sql, b), run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...args(sql, a)).changes) } }), first: async () => raw.prepare(sql).get(...args(sql, a)) ?? null, all: async () => ({ results: raw.prepare(sql).all(...args(sql, a)) }) });
const sent = []; globalThis.fetch = async (_u, init) => { sent.push(JSON.parse(init.body)); return Response.json({ id: "1" }); };
let opened = "";
const due = [{ id: "u1:welcome:once", email: "ann@test", template: "goclip-welcome", data: { name: "Ann Banda", plan: "free", month: 20 } }], taken = [];
const env = { RESEND_API_KEY: "k", DB: { prepare: (s) => stmt(s), batch: async (all) => { for (const s of all) await s.run(); } }, GOCLIP_MAIL: { opened: async () => opened, due: async () => due, taken: async (ids) => taken.push(...ids) } };
const out = await build({ stdin: { contents: 'export * from "./worker/mailer"; export * from "./worker/goclip-mail";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", write: false, platform: "neutral" });
const m = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));

test("one email a person and moment, by first name, from support, with a way out", async () => {
  await m.queueGoclip(env); await m.queueGoclip(env); await m.drainOutbox(env);
  assert.equal(sent.length, 1); assert.equal(taken[0], "u1:welcome:once"); assert.match(sent[0].subject, /Welcome to GoClip, Ann\./); assert.match(sent[0].from, /support@golidee/); assert.match(sent[0].html, /api\/unsubscribe/);
});
test("the plans above theirs, and a name can never carry html", () => {
  const say = (t, plan, name = "Ann") => m.goclipMail(t, { name, plan, left: 0, month: 150 }).body;
  assert.match(say("goclip-out", "free"), /Get Starter[\s\S]*Get Pro/); assert.doesNotMatch(say("goclip-out", "starter"), /Get Starter/); assert.doesNotMatch(say("goclip-welcome", "pro"), /Get Pro/);
  assert.doesNotMatch(say("goclip-welcome", "free", "<img/src=x>"), /<img\/src/); assert.doesNotMatch(say("goclip-welcome", "free", "ann@test"), /ann@test/);
});
test("a full day: receipts still go, the rest waits; unsubscribed gets nothing", async () => {
  sent.length = 0; const now = Date.now(), add = raw.prepare("INSERT INTO golide_outbox (to_email,template,payload,status,send_after,sent_at) VALUES (?,?,'{}',?,?,?)");
  for (let i = 0; i < 80; i++) add.run("x@test", "whats-new", "sent", now, now);
  add.run("b@test", "goclip-low", "queued", now - 9, null); add.run("c@test", "receipt", "queued", now - 1, null); await m.drainOutbox(env);
  assert.deepEqual(sent.map((s) => s.to[0]), ["c@test"]);
  raw.exec("UPDATE golide_outbox SET sent_at=0 WHERE status='sent'; INSERT INTO golide_leads (email,status) VALUES ('b@test','unsubscribed')"); await m.drainOutbox(env); assert.equal(sent.length, 1);
});
test("the waiting list hears that GoClip is open, once, and nobody before it is", async () => {
  sent.length = 0; due.length = 0; raw.prepare("INSERT INTO golide_leads (email,status,name,offer,first_source,created_at) VALUES ('w@test','','Wena','goclip','goclip',5), ('s@test','','Sam','goclip','signup/google',5), ('u@test','unsubscribed','','goclip','goclip',5)").run();
  const real = Date.now; Date.now = () => Date.parse("2026-12-31T10:00:00+02:00");      // before it opens: he is told at once that he is on the list, once
  await m.queueGoclip(env); await m.queueGoclip(env); await m.drainOutbox(env); Date.now = real;
  assert.deepEqual(sent.map((s) => s.to[0]).sort(), ["s@test", "w@test"]); assert.match(sent.find((s) => s.to[0] === "s@test").html, /account is ready/); assert.doesNotMatch(sent.find((s) => s.to[0] === "w@test").html, /account is ready/); sent.length = 0;
  opened = new Date().toISOString(); await m.queueGoclip(env); await m.queueGoclip(env); await m.drainOutbox(env);
  assert.deepEqual(sent.map((s) => [s.to[0], s.subject]).sort(), [["s@test", "GoClip is open, Sam"], ["w@test", "GoClip is open, Wena"]]);
});

test("two senders in the same second send one email", async () => {
  raw.exec("DELETE FROM golide_outbox"); sent.length = 0;
  raw.exec("INSERT INTO golide_outbox (to_email, template, payload, send_after, created_at) VALUES ('once@test','goclip-welcome','{}',1,1)");
  await Promise.all([m.drainOutbox(env), m.drainOutbox(env)]);
  assert.equal(sent.length, 1);
});
