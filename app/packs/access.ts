import { cookies } from "next/headers";
import { getGolideUser } from "../golide-auth";
import { LEAD_COOKIE, leadExists } from "../golide-growth";

// Open to anyone who gave an email (lead cookie) or has a GOLIDE account.
export async function hasPackAccess() {
  const id = Number((await cookies()).get(LEAD_COOKIE)?.value || 0);
  if (id && await leadExists(id).catch(() => false)) return true;
  return !!(await getGolideUser().catch(() => null));
}
