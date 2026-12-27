import type { MetadataRoute } from "next";
import { loadBlocks } from "./free/blocks";
import { PAIRS, TOOLS, WORKFLOWS, pairSlug } from "./ai/data";
import { goclipMode } from "./golide-goclip";
import { PRICES_CHECKED } from "./ai/profiles";
import { HUBS } from "./best/hubs";
import { listArticles } from "./guides/articles";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import { marketplaceProductUrl } from "./ventures/market-systems/market-links";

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
  "/digital-products",
  "/about",
  "/list-your-tool",
  "/studio-work",
  "/films",
  "/founder",
  "/ai-tools",
  "/workflows",
  "/compare",
  "/privacy",
  "/terms",
  "/affiliate-disclosure",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blocks, articles, products, goclip] = await Promise.all([loadBlocks(), listArticles().catch(() => []), listPublishedProducts(), goclipMode()]);

  const checked = new Date(`${PRICES_CHECKED} UTC`);      // when the prices on these pages were last read at the makers
  return [
    ...hubRoutes.map((route) => ({ url: `${base}${route}` })),
    { url: `${base}/guides` },
    ...(goclip.mode === "open" ? [{ url: `${base}/goclip` }, { url: `${base}/goclip/terms` }] : []),
    ...articles.map((a) => ({ url: `${base}/guides/${a.slug}`, lastModified: new Date(a.updated_at) })),
    ...products.map((p) => ({ url: marketplaceProductUrl(p.slug) })),
    ...HUBS.map((h) => ({ url: `${base}/best/${h.slug}`, lastModified: checked })),
    ...WORKFLOWS.map((w) => ({ url: `${base}/workflows/${w.slug}`, lastModified: checked })),
    ...TOOLS.map((t) => ({ url: `${base}/ai-tools/${t.id}`, lastModified: checked })),
    ...PAIRS.map((p) => ({ url: `${base}/compare/${pairSlug(p)}`, lastModified: checked })),
    // The free library and one page per 3D block (each with its own title, image and structured data).
    { url: `${base}/free` },
    ...blocks.map((block) => ({ url: `${base}/free/${block.id}`, images: [`${base}/free/stills/${block.id}.webp`] })),
  ];
}
