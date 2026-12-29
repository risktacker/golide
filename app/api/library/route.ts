import { NextResponse } from "next/server";
import { getGolideUser } from "../../golide-auth";
import { getLibrary, saveLibrary } from "../../my-library";

export const dynamic = "force-dynamic";
const quiet = { headers: { "cache-control": "no-store" } };

export async function GET() {
  const user = await getGolideUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401, ...quiet });
  // `who` only tells this browser whether it kept things for the same person before
  const who = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(user.id)))).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
  return NextResponse.json({ who, ...(await getLibrary(user.id)) }, quiet);
}
export async function PUT(request: Request) {
  const user = await getGolideUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401, ...quiet });
  const text = await request.text();
  if (text.length > 20000) return NextResponse.json({ error: "Too much." }, { status: 413 });
  let body: unknown; try { body = JSON.parse(text); } catch { return NextResponse.json({ error: "Not readable." }, { status: 400 }); }
  await saveLibrary(user.id, body);
  return NextResponse.json({ ok: true }, quiet);
}
