import { PROFILES_A } from "./profiles-a";
import { PROFILES_B } from "./profiles-b";
import type { Profile } from "./profile-types";
import type { Tool } from "./data";

export type { Profile };
export const PROFILES: Record<string, Profile> = { ...PROFILES_A, ...PROFILES_B };
export const PRICES_CHECKED = "27 December 2026";
export const profileOf = (id: string): Profile | undefined => PROFILES[id];

// The real logo of a tool: the site's own icon, served by Google's favicon service (the page shows a letter behind it,
// so a missing icon never leaves a hole).
export const logoOf = (t: Tool) => t.ours ? "/brand/favicon.png" : `https://www.google.com/s2/favicons?domain=${new URL(t.url).hostname}&sz=128`;

// "from $20/mo" or "Free": the cheapest paid plan, else free.
export function startingPrice(p: Profile | undefined): string {
  if (!p) return "";
  const paid = p.pricing.plans.find(([, price]) => /\$|€/.test(price) && !/^\$0\b/.test(price));
  return paid ? paid[1].replace(/^from /, "") : p.pricing.plans.length ? p.pricing.plans[0][1] : "";
}
