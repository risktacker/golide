import { env } from "cloudflare:workers";
import { unsubToken } from "../../../worker/mailer";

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
  return new Response("<!doctype html><meta name=viewport content='width=device-width'><body style='font-family:sans-serif;padding:40px'><h1>Unsubscribed</h1><p>You will not get more emails from GOLIDE.</p><p><a href='https://golidee.com'>golidee.com</a></p>", { headers: { "content-type": "text/html; charset=utf-8" } });
}
export const GET = run;
export const POST = run;
