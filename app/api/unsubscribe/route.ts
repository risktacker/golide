import { env } from "cloudflare:workers";
import { unsubToken } from "../../../worker/mailer";
import { ensureNewsletter } from "../../../worker/newsletter";

export const dynamic = "force-dynamic";

// One-click unsubscribe (GET from the email link, POST from mail apps). Marks the lead unsubscribed and cancels queued mail.
async function run(request: Request) {
  const url = new URL(request.url);
  const email = (url.searchParams.get("e") || "").toLowerCase();
  const token = url.searchParams.get("t") || "";
  if (!email || token !== await unsubToken(email)) return new Response("Link not valid.", { status: 400 });
  await env.DB.batch([
    env.DB.prepare("UPDATE golide_leads SET status = 'unsubscribed', updated_at = ?2 WHERE email = ?1").bind(email, Date.now()),
    env.DB.prepare("UPDATE golide_outbox SET status = 'cancelled' WHERE to_email = ?1 AND status = 'queued'").bind(email),
  ]);
  await ensureNewsletter(env.DB);
  await env.DB.prepare(`INSERT INTO golide_newsletter (email, source, status, created_at, updated_at) VALUES (?1, 'unsubscribe', 'unsubscribed', ?2, ?2)
    ON CONFLICT(email) DO UPDATE SET status = 'unsubscribed', updated_at = ?2`).bind(email, Date.now()).run();
  return new Response("<!doctype html><meta name=viewport content='width=device-width'><body style='font-family:sans-serif;padding:40px'><h1>Unsubscribed</h1><p>You will not get more emails from GOLIDE.</p><p><a href='https://golidee.com'>golidee.com</a></p>", { headers: { "content-type": "text/html; charset=utf-8" } });
}
export const GET = run;
export const POST = run;
