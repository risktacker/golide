import { env } from "cloudflare:workers";
import { getAccess } from "../../access";

export const dynamic = "force-dynamic";

// Premium members ask for their monthly workflow setup (and Pro/Premium members for help). Lands in /admin/business.
export async function POST(request: Request) {
  const { user, tier } = await getAccess();
  if (!user) return Response.json({ ok: false, error: "Sign in first." }, { status: 401 });
  if (tier !== "premium") return Response.json({ ok: false, error: "Monthly setup is part of Premium." }, { status: 403 });
  const body = await request.json().catch(() => null) as { workflow?: string; details?: string } | null;
  const details = String(body?.details || "").trim().slice(0, 2000);
  if (details.length < 10) return Response.json({ ok: false, error: "Tell us a little more (one or two lines)." }, { status: 400 });
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, kind TEXT NOT NULL,
      workflow TEXT NOT NULL DEFAULT '', details TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at INTEGER NOT NULL)`),
    env.DB.prepare("INSERT INTO golide_requests (email, kind, workflow, details, created_at) VALUES (?1, 'premium-setup', ?2, ?3, ?4)")
      .bind(user.email, String(body?.workflow || "").slice(0, 80), details, now),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS golide_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, to_email TEXT NOT NULL, template TEXT NOT NULL,
      payload TEXT NOT NULL DEFAULT '{}', send_after INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'queued', error TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, sent_at INTEGER)`),
  ]);
  return Response.json({ ok: true });
}
