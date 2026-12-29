import type { Metadata } from "next";
import { requireAdmin } from "../../golide-auth";
import { getBusiness, getPath } from "../../golide-growth";
import { daysOf } from "../desk";
import BusinessView from "./view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Business", robots: { index: false, follow: false } };

export default async function BusinessPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin("/admin/business");
  const days = daysOf((await searchParams).days), span = days * 86400000, t = Date.now();
  const [b, now, before] = await Promise.all([getBusiness(days), getPath(t - span, t), getPath(t - 2 * span, t - span)]);
  return <BusinessView b={b} path={{ now, before }} days={days} />;
}
