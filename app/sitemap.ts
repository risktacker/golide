import type { MetadataRoute } from "next";
import { loadBlocks } from "./free/blocks";
import { PAIRS, TOOLS, WORKFLOWS, pairSlug } from "./ai/data";
import { HUBS } from "./best/hubs";
import { listArticles } from "./guides/articles";

// Only final, canonical, indexable URLs belong here. Never list a URL that
// redirects (worker/index.ts sends /content-engine to studio.golidee.com and
// /ventures/market-systems/* to marketplace.golidee.com) or one marked noindex
// (/partners, /login, /manage). Search Console flags those as "Page with redirect".
// The marketplace subdomain is retired (owner 2026-12-16): it redirects to golidee.com.
const base = "https://golidee.com";
const hubRoutes = [
  "/",
  "/services",
  "/pricing",
  "/about",
  "/list-your-tool",
  "/studio-work",
  "/founder",
  "/ai-tools",
  "/workflows",
  "/compare",
  "/privacy",
  "/terms",
  "/affiliate-disclosure",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blocks, articles] = await Promise.all([loadBlocks(), listArticles().catch(() => [])]);

  return [
    ...hubRoutes.map((route) => ({ url: `${base}${route}` })),
    { url: `${base}/guides` },
    ...articles.map((a) => ({ url: `${base}/guides/${a.slug}`, lastModified: new Date(a.updated_at) })),
    ...HUBS.map((h) => ({ url: `${base}/best/${h.slug}` })),
    ...WORKFLOWS.map((w) => ({ url: `${base}/workflows/${w.slug}` })),
    ...TOOLS.map((t) => ({ url: `${base}/ai-tools/${t.id}` })),
    ...PAIRS.map((p) => ({ url: `${base}/compare/${pairSlug(p)}` })),
    // The free library and one page per 3D block (each with its own title, image and structured data).
    { url: `${base}/free` },
    ...blocks.map((block) => ({ url: `${base}/free/${block.id}`, images: [`${base}/free/stills/${block.id}.webp`] })),
  ];
}
