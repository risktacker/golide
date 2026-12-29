import { NextResponse } from "next/server";
import { createGolideSession, getSupabasePublicConfig, safeRelativePath, toGolideUser } from "../../../../golide-auth";

export const dynamic = "force-dynamic";
const no = (error: string, status: number) => NextResponse.json({ error }, { status });

// Google's one-tap box hands the page a signed note about who tapped. Supabase checks Google's signature, that it was made for our client and
// that it answers this very box (the nonce); only then the account opens. Only our own pages may ask.
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return no("Not from our page.", 403);
  const body = await request.json().catch(() => null) as { credential?: unknown; nonce?: unknown; returnTo?: unknown } | null;
  const credential = typeof body?.credential === "string" ? body.credential : "", nonce = typeof body?.nonce === "string" ? body.nonce : "";
  if (!credential || credential.length > 6000 || nonce.length < 32 || nonce.length > 200) return no("Google sign-in did not finish.", 400);
  let config: ReturnType<typeof getSupabasePublicConfig>;
  try { config = getSupabasePublicConfig(); } catch { return no("Authentication is unavailable.", 503); }
  const response = await fetch(`${config.url}/auth/v1/token?grant_type=id_token`, {
    method: "POST", headers: { apikey: config.publishableKey, "content-type": "application/json" },
    body: JSON.stringify({ provider: "google", id_token: credential, nonce }), cache: "no-store",
  });
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  const user = response.ok ? toGolideUser(payload.user as Parameters<typeof toGolideUser>[0]) : null;
  if (!user) return no("Google sign-in could not be verified.", 401);
  const asked = safeRelativePath(typeof body?.returnTo === "string" ? body.returnTo : "/");
  const returnTo = /^\/goclip\/?([?#]|$)/.test(asked) ? "/goclip/app" : asked;
  await createGolideSession(user, request, "google", returnTo.startsWith("/goclip"));
  return NextResponse.json({ ok: true, returnTo });
}
