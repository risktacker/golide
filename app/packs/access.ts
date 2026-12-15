import { atLeast, getAccess } from "../access";

// The 12 printable workflow packs are Pro (owner, 15 Dec 2026).
export async function hasPackAccess() {
  return atLeast((await getAccess()).tier, "pro");
}
