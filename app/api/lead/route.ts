import { cookies } from "next/headers";
import { countryOf } from "../../golide-records";
import { LEAD_COOKIE, isEmail, recordLead } from "../../golide-growth";

export const dynamic = "force-dynamic";

// Every email form on the site posts here (lead-capture.tsx). Saves or updates the lead, queues the 7-day emails and
// sets a cookie that unlocks the workflow packs and the 3D kit on this browser. No account needed.
const BOT = /bot|crawl|spider|headless|curl|wget|python|axios/i;
const str = (v: unknown) => (typeof v === "string" ? v : "");

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") || "";
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || BOT.test(ua)) return Response.json({ ok: false, error: "bad request" }, { status: 400 });
  if (str(body.website)) return Response.json({ ok: true }); // honeypot: bots fill the hidden field
  const email = str(body.email).trim().toLowerCase();
  if (!isEmail(email)) return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });

  const { id } = await recordLead({
    email, name: str(body.name), role: str(body.role), need: str(body.need), source: str(body.source),
    tool: str(body.tool).toLowerCase().replace(/[^a-z0-9-]/g, ""), offer: str(body.offer), utm: str(body.utm), country: countryOf(request),
  });
  (await cookies()).set(LEAD_COOKIE, String(id), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365, domain: ".golidee.com" });
  return Response.json({ ok: true });
}
