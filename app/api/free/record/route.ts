import { getGolideUser, loginPath } from "../../../golide-auth";
import { countryOf, recordDownload } from "../../../golide-records";

export const dynamic = "force-dynamic";

// A block made your own on /free/block (owner 2026-12-07, after SitePatent asked how a downloaded block lines up with
// someone else's narration): the video is recorded in the person's own browser, so nothing is served here; the
// download is recorded like the kit's, behind the same free account.
function clean(value: string | null, max = 60) {
  const v = (value || "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]*$/.test(v) ? v.slice(0, max) : "";
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const block = clean(url.searchParams.get("block"));
  const user = await getGolideUser();
  if (!user) {
    // back: the block page with the person's own settings, so they come back to what they made
    const back = url.searchParams.get("back") || `/free/block?id=${encodeURIComponent(block)}`;
    return Response.json({ ok: false, login: loginPath(back) }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  await recordDownload(user, "custom-video", block, "custom", countryOf(request));
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
