import { getGolideUser, isAdminUser, type GolideUser } from "./golide-auth";
import { entitlementsFor } from "./golide-pay";

// Who is looking, and what they have paid for (owner, 15 Dec: Free / Pro / Premium, everything behind an account).
//   guest   not signed in: directory, comparisons, guides, workflow outlines, 3D previews
//   free    signed in: + 3D kit download, saved tools, workflow steps
//   pro     paid: + every prompt, the workflow packs, the video pack, new blocks
//   premium paid: + everything in Pro, source files for commercial use, one workflow set up for you each month
export type Tier = "guest" | "free" | "pro" | "premium";
export const RANK: Record<Tier, number> = { guest: 0, free: 1, pro: 2, premium: 3 };

export async function getAccess(): Promise<{ user: GolideUser | null; tier: Tier; owns: Set<string> }> {
  const user = await getGolideUser().catch(() => null);
  if (!user) return { user: null, tier: "guest", owns: new Set() };
  if (isAdminUser(user)) return { user, tier: "premium", owns: new Set(["pro", "premium", "video-pack"]) };
  const now = Date.now();
  const live = (await entitlementsFor(user.email).catch(() => [])).filter((e) => e.status === "active" && (!e.expires_at || e.expires_at > now));
  const owns = new Set<string>(live.map((e) => e.entitlement));
  const tier: Tier = owns.has("premium") ? "premium" : owns.has("pro") ? "pro" : "free";
  return { user, tier, owns };
}
export const atLeast = (tier: Tier, need: Tier) => RANK[tier] >= RANK[need];
