import { env } from "cloudflare:workers";

// Is GoClip open? The switch is in Studio (studio.golidee.com/goclip-saas): off, invite or open. With a cookie it also says
// whether this person may enter now (open to all, or on the invite list). Studio not answering counts as closed.
type StudioFetch = { fetch: (input: string, init?: RequestInit) => Promise<Response> };
const studio = (path: string, init?: RequestInit) => {
  const bound = (env as unknown as { STUDIO?: StudioFetch }).STUDIO;
  const url = `https://studio.golidee.com/saas/api/${path}`;
  return bound ? bound.fetch(url, init) : fetch(url, init);
};

export async function goclipMode(cookie = ""): Promise<{ mode: "off" | "invite" | "open"; links: boolean; socials?: string[]; free_left?: number; enter: boolean }> {
  try {
    const res = await studio("public");
    if (!res.ok) return { mode: "off", links: false, enter: false };
    const s = await res.json() as { mode: "off" | "invite" | "open"; links: boolean; socials?: string[]; free_left?: number };
    if (s.mode === "open") return { ...s, enter: true };
    if (!cookie.includes("golide-session")) return { ...s, enter: false };
    return { ...s, enter: (await studio("goclip/account", { headers: { cookie } })).ok };
  } catch { return { mode: "off", links: false, enter: false }; }
}
