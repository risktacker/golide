import { NextResponse } from "next/server";
import { createGolideSession, getSupabasePublicConfig, safeRelativePath, toGolideUser } from "../../../golide-auth";

// where the button in the confirmation email lands: the page that also finishes a Google sign-in (already allowed in Supabase)
function confirmUrl(url: URL) {
  const host = url.hostname.toLowerCase();
  return host === "golidee.com" || host.endsWith(".golidee.com") ? "https://golidee.com/auth/oauth-callback" : `${url.origin}/auth/oauth-callback`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { name?: unknown; email?: unknown; password?: unknown; mode?: unknown; returnTo?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const mode = body?.mode === "signup" ? "signup" : "signin";
  const returnTo = safeRelativePath(typeof body?.returnTo === "string" ? body.returnTo : "/");
  // the name they are greeted by, on the site and in emails (owner 2026-12-27); a sign-up with Google brings its own
  const name = typeof body?.name === "string" ? body.name.replace(/[<>@\s]+/g, " ").trim().slice(0, 40) : "";
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });

  let config: ReturnType<typeof getSupabasePublicConfig>;
  try { config = getSupabasePublicConfig(); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Authentication is unavailable." }, { status: 503 }); }

  const endpoint = mode === "signup" ? `${config.url}/auth/v1/signup?redirect_to=${encodeURIComponent(confirmUrl(new URL(request.url)))}` : `${config.url}/auth/v1/token?grant_type=password`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { apikey: config.publishableKey, "content-type": "application/json" },
    body: JSON.stringify({ email, password, ...(mode === "signup" ? { data: { ...(name ? { full_name: name } : {}), start: returnTo } } : {}) }),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) {
    const message = typeof payload.msg === "string" ? payload.msg : typeof payload.message === "string" ? payload.message : typeof payload.error_description === "string" ? payload.error_description : "Could not sign in.";
    return NextResponse.json({ error: message }, { status: response.status >= 400 && response.status < 500 ? response.status : 502 });
  }

  // Supabase sends nothing to an address that already has an account and answers as if it had; the only sign is an empty list of sign-in ways
  // (owner 2026-12-29: he waited for an email that was never sent)
  const made = (payload.user || payload) as { identities?: unknown[] };
  if (mode === "signup" && Array.isArray(made.identities) && !made.identities.length)
    return NextResponse.json({ exists: true, error: "This email already has an account. Sign in with its password or with Google. No password yet? Press Forgot your password." }, { status: 409 });

  const user = toGolideUser(payload.user as Parameters<typeof toGolideUser>[0]);
  const accessToken = typeof payload.access_token === "string" ? payload.access_token : "";
  if (mode === "signup" && (!user || !accessToken)) {
    return NextResponse.json({ ok: true, confirmationRequired: true, message: "Tap the button in it and your account opens. Not there in a minute? Look in spam." });
  }
  if (!user) return NextResponse.json({ error: "Supabase did not return a usable user account." }, { status: 502 });

  await createGolideSession(user, request, "password", returnTo.startsWith("/goclip"));
  return NextResponse.json({ ok: true, returnTo });
}
