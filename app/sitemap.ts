import type { MetadataRoute } from "next";
import { listPublishedProducts } from "./ventures/market-systems/market-data";
import { MARKETPLACE_ORIGIN, marketplaceProductUrl } from "./ventures/market-systems/market-links";
import { loadBlocks } from "./free/blocks";
import { PAIRS, TOOLS, WORKFLOWS, pairSlug } from "./ai/data";
import { HUBS } from "./best/hubs";
import { listArticles } from "./guides/articles";

// Only final, canonical, indexable URLs belong here. Never list a URL that
// redirects (worker/index.ts sends /content-engine to studio.golidee.com and
// /ventures/market-systems/* to marketplace.golidee.com) or one marked noindex
// (/partners, /login, /manage). Search Console flags those as "Page with redirect".
// Cross-host entries for marketplace.golidee.com are valid because golidee.com
// is verified as a Domain property, which covers every subdomain.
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
  const [products, blocks, articles] = await Promise.all([listPublishedProducts(), loadBlocks(), listArticles().catch(() => [])]);
  const newestProduct = products.reduce<Date | undefined>((latest, product) => {
    const updated = new Date(product.updatedAt);
    return !latest || updated > latest ? updated : latest;
  }, undefined);

  return [
    ...hubRoutes.map((route) => ({ url: `${base}${route}` })),
    { url: `${base}/guides` },
    ...articles.map((a) => ({ url: `${base}/guides/${a.slug}`, lastModified: new Date(a.updated_at) })),
    ...HUBS.map((h) => ({ url: `${base}/best/${h.slug}` })),
    ...WORKFLOWS.map((w) => ({ url: `${base}/workflows/${w.slug}` })),
    ...TOOLS.map((t) => ({ url: `${base}/ai-tools/${t.id}` })),
    ...PAIRS.map((p) => ({ url: `${base}/compare/${pairSlug(p)}` })),
    { url: `${MARKETPLACE_ORIGIN}/`, ...(newestProduct ? { lastModified: newestProduct } : {}) },
    ...products.map((product) => ({
      url: marketplaceProductUrl(product.slug),
      lastModified: new Date(product.updatedAt),
    })),
    // The free library and one page per 3D block (each with its own title, image and structured data).
    { url: `${base}/free` },
    ...blocks.map((block) => ({ url: `${base}/free/${block.id}`, images: [`${base}/free/stills/${block.id}.webp`] })),
  ];
}
