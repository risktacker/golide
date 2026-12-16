import type { Metadata } from "next";
import { requireAdmin } from "../../golide-auth";
import PartnersClient from "./partners-client";

export const dynamic = "force-dynamic";

// Partner Engine lives with the owner's business pages (owner 2026-12-16: the marketplace subdomain is gone).
export const metadata: Metadata = {
  title: "Partner Engine",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
};

export default async function Page() {
  await requireAdmin("/admin/partners");
  return <PartnersClient />;
}
