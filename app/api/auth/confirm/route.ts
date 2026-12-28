import { NextResponse } from "next/server";
import { createGolideSession, getSupabasePublicConfig, safeRelativePath, toGolideUser } from "../../../golide-auth";

// The button in the "Confirm your email" email (owner 2026-12-28): Supabase sends them back with a short token; we ask Supabase whose
// it is, open the account and take them where they were going when they signed up, on whichever device they opened the email.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!token || token.length > 6000) return NextResponse.json({ error: "Your email is confirmed. Sign in to continue." }, { status: 400 });

  let config: ReturnType<typeof getSupabasePublicConfig>;
  try { config = getSupabasePublicConfig(); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Authentication is unavailable." }, { status: 503 }); }

  const response = await fetch(`${config.url}/auth/v1/user`, { headers: { apikey: config.publishableKey, authorization: `Bearer ${token}` }, cache: "no-store" });
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  const user = response.ok && payload.email_confirmed_at ? toGolideUser(payload as Parameters<typeof toGolideUser>[0]) : null;
  if (!user) return NextResponse.json({ error: "This link is used or too old. Sign in with your email and password." }, { status: 401 });

  const meta = (payload.user_metadata || {}) as Record<string, unknown>;
  const returnTo = safeRelativePath(typeof meta.start === "string" ? meta.start : "/");
  await createGolideSession(user, request, "password", returnTo.startsWith("/goclip"));
  return NextResponse.json({ ok: true, returnTo });
}
