/** Cloudflare Worker entry point for the vinext-starter template. */
import { queueIssues } from "./newsletter";
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { drainOutbox, queueGoclip } from "./mailer";
import { drainOutbound, queueSequences } from "./outbound";
import { weeklyReport } from "./report";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  PAID?: R2Bucket;
  STUDIO?: Fetcher;
  EMAIL?: { send(message: unknown): Promise<unknown> };
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// First path segments on marketplace.golidee.com that are NOT product slugs:
// app routes, public/ asset folders and paths handled elsewhere in this worker.
// Add a new top-level app route or public folder here, or the marketplace will
// treat it as a product slug.
const marketplaceReservedSegments = new Set([
  "jobsearch", "partners", "manage", "shared", "studio", "content-engine", "ventures",
  "api", "auth", "login", "admin-only", "founder", "portfolio", "privacy", "projects", "research", "terms",
  "audio", "brand", "experience", "fonts", "marketplace", "marketplace-assets", "videos", "free", "account", "admin",
  "go", "packs", "pricing", "checkout", "affiliate-disclosure", "list-your-tool", "best", "guides", "about", "films",
]);

const worker = {
  // Every 10 minutes (wrangler triggers.crons): send what is due in golide_outbox. No-op until EMAIL is bound.
  async scheduled(event: { cron?: string }, env: Env, ctx: ExecutionContext): Promise<void> {
    // Monday report rides the 10-minute cron (Workers Free allows 5 crons per account): Monday 04:00-04:09 UTC.
    const now = new Date();
    if (now.getUTCDay() === 1 && now.getUTCHours() === 4 && now.getUTCMinutes() < 10) ctx.waitUntil(weeklyReport(env as never).then((r) => console.log("weekly", JSON.stringify(r))));
    void event;
    // newsletter (owner 2026-12-16): a newly published guide is queued to every subscriber before the mailer runs
    ctx.waitUntil(Promise.allSettled([queueIssues((env as never as { DB: D1Database }).DB).catch((e) => console.log("newsletter", String(e))).then(() => queueGoclip(env as never)).catch((e) => console.log("goclip mail", String(e))).then(() => drainOutbox(env as never)), queueSequences(env as never).then(() => drainOutbound(env as never))])
      .then((r) => console.log("cron", JSON.stringify(r))));
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();
    // One home for Google: www and plain http go to https://golidee.com (301),
    // so Google stops picking www.golidee.com as the canonical homepage.
    if (hostname === "www.golidee.com" || (hostname === "golidee.com" && url.protocol === "http:")) {
      url.hostname = "golidee.com";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    const marketplaceHost = hostname === "marketplace.golidee.com";
    const legacyMarketPath = "/ventures/market-systems";
    const jobSearchSlug = "job-search-conversion-system-62224";

    // The marketplace subdomain is retired (owner 2026-12-16). Partner Engine moved to golidee.com/admin/partners; the
    // Job Search toolkit that buyers already own keeps working on golidee.com; everything else goes home.
    if (marketplaceHost) {
      const p = url.pathname.replace(/\/+$/, "");
      if (p === "/partners") return Response.redirect("https://golidee.com/admin/partners", 301);
      if (p === "/jobsearch/jobsearch-toolkit") return Response.redirect("https://golidee.com/marketplace/jobsearch/jobsearch-toolkit/", 301);
      if (p.startsWith("/free")) return Response.redirect(`https://golidee.com${url.pathname}${url.search}`, 301);
      if (url.pathname.startsWith("/api/")) { /* APIs still answer on the old host */ }
      else {
        // Each old product address goes to its own page (owner 2026-12-17: books keep a home at /digital-products).
        const old = p.replace(legacyMarketPath, "").split("/")[1] || "";
        const slug = old === "jobsearch" ? jobSearchSlug : /-\d{4,}$/.test(old) ? old : "";
        return Response.redirect(`https://golidee.com/digital-products${slug ? `/${slug}` : ""}`, 301);
      }
    }

    // Migration safety: any stale GOLIDE link that still points at the old
    // ChatGPT-hosted auth route is redirected into the first-party login page.
    if (url.pathname === "/signin-with-chatgpt") {
      const returnTo = url.searchParams.get("return_to") || "/";
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnTo", returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/");
      return Response.redirect(loginUrl, 307);
    }

    // One home for the free 3D library (owner 2026-12-02): golidee.com/free. The marketplace copy confused Search
    // Console (two URLs, one page), so every /free page on the marketplace host moves there permanently. Static files
    // (kit, stills, embed, blocks.json) are served before the worker and are not affected.
    if (marketplaceHost && (url.pathname === "/free" || url.pathname.startsWith("/free/")) && url.pathname !== "/free/golide-3d-blocks.zip") {
      return Response.redirect(`https://golidee.com${url.pathname}${url.search}`, 301);
    }

    // The free 3D kit needs a free account (owner 2026-12-01). wrangler.jsonc routes this path to the worker first
    // (assets.run_worker_first), so the zip is never handed out as a plain static file; the API route checks the
    // sign-in, records the download and streams the zip.
    if (url.pathname === "/free/golide-3d-blocks.zip") {
      const gate = new URL("/api/free/download", request.url);
      gate.searchParams.set("from", "direct");
      return Response.redirect(gate, 302);
    }

    // Old block URLs (/free/block?id=...) from before each block had its own page: YouTube descriptions and the exported
    // kit still link here, so they move permanently to /free/<id> (wrangler.jsonc routes /free/block to the worker first).
    if (url.pathname === "/free/block" || url.pathname === "/free/block/") {
      const id = url.searchParams.get("id") || "";
      return Response.redirect(new URL(/^[a-z0-9-]{1,60}$/.test(id) ? `/free/${id}` : "/free", request.url), 308);
    }

    if (/^\/ai-tools\/opusclip\/?$/.test(url.pathname)) return Response.redirect("https://golidee.com/ai-tools/goclip", 301);      // GoClip took its place (owner 1 Jan 2027)

    if (!marketplaceHost && ["/studio", "/studio/", "/content-engine", "/content-engine/"].includes(url.pathname)) {
      return Response.redirect("https://studio.golidee.com/", 308);
    }

    if (!marketplaceHost && (url.pathname === "/manage/partners" || url.pathname === "/manage/partners/")) {
      return Response.redirect("https://golidee.com/admin/partners", 308);
    }

    if (!marketplaceHost && url.pathname.startsWith(legacyMarketPath) && !url.pathname.startsWith(`${legacyMarketPath}/manage`)) {
      const suffix = url.pathname.slice(legacyMarketPath.length).replace(/^\/+|\/+$/g, "");
      // Redirect straight to the canonical URL (no trailing slash) so crawlers get one hop, not a chain.
      return Response.redirect(`https://golidee.com/digital-products${/^[a-z0-9-]+$/.test(suffix) ? `/${suffix}` : ""}`, 308);
    }

    if (marketplaceHost) {
      if (url.pathname.startsWith(legacyMarketPath)) {
        const suffix = url.pathname.slice(legacyMarketPath.length).replace(/^\/+|\/+$/g, "");
        const destination = suffix === "manage" ? `/manage${url.search}` : suffix === jobSearchSlug ? "/jobsearch" : suffix ? `/${suffix}` : "/";
        return Response.redirect(`https://marketplace.golidee.com${destination}`, 308);
      }

      // One URL per page: the trailing-slash variants used to serve the same page with a 200,
      // which Search Console reports as "Alternate page with proper canonical tag".
      if (url.pathname === "/jobsearch/" || url.pathname === "/partners/") {
        return Response.redirect(`https://marketplace.golidee.com${url.pathname.slice(0, -1)}${url.search}`, 308);
      }

      // The free library (/free, /free/block) is a page of the Next app (both themes, site header and footer); its
      // data and the 3D kit stay static in public/free/. wrangler.jsonc routes these paths to the worker first so the
      // exported static index.html/block.html are never served in their place.

      // Every product lives at marketplace.golidee.com/<slug> (its canonical URL, see
      // market-links.ts). A single lowercase slug segment that isn't an app route or a
      // public asset folder is served by the product page; unknown slugs 404 there.
      const productSlug = url.pathname.match(/^\/([a-z0-9]+(?:-[a-z0-9]+)*)(\/?)$/);
      if (productSlug && !marketplaceReservedSegments.has(productSlug[1])) {
        if (productSlug[2]) return Response.redirect(`https://marketplace.golidee.com/${productSlug[1]}${url.search}`, 308);
        url.pathname = `${legacyMarketPath}/${productSlug[1]}`;
        request = new Request(url, request);
        return handler.fetch(request, env, ctx);
      }

      if (url.pathname === "/jobsearch/jobsearch-toolkit" || url.pathname === "/jobsearch/jobsearch-toolkit/") {
        const assetResponse = await env.ASSETS.fetch(new Request(new URL("/marketplace/jobsearch/jobsearch-toolkit/", request.url), request));
        if (!assetResponse.ok) return assetResponse;
        const html = (await assetResponse.text()).replaceAll("/signin-with-chatgpt?return_to=", "/login?returnTo=");
        const headers = new Headers(assetResponse.headers);
        headers.set("content-type", "text/html; charset=utf-8");
        headers.set("cache-control", "no-cache");
        headers.delete("content-length");
        return new Response(html, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
      }

      const marketplaceAssets: Record<string, string> = {
        "/shared/tokens.css": "/marketplace-assets/tokens.css",
        "/shared/theme.js": "/marketplace-assets/theme.js",
        "/golide-logo.png": "/marketplace-assets/golide-logo.png",
      };
      const assetPath = marketplaceAssets[url.pathname];
      if (assetPath) return env.ASSETS.fetch(new Request(new URL(assetPath, request.url), request));

      if (url.pathname === "/partners" || url.pathname === "/partners/") url.pathname = `${legacyMarketPath}/partners`;
      else if (url.pathname === "/manage" || url.pathname === "/manage/") url.pathname = `${legacyMarketPath}/manage`;
      else if (url.pathname === "/" || url.pathname === "") url.pathname = legacyMarketPath;
      else if (url.pathname === "/jobsearch" || url.pathname === "/jobsearch/") url.pathname = `${legacyMarketPath}/${jobSearchSlug}`;
      request = new Request(url, request);
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    // GoClip (owner 2026-12-23): the app lives at golidee.com/goclip/app and is answered by the Studio Worker, which checks
    // the same golidee.com sign-in again. /goclip itself (the sales page) and /goclip/terms are pages of this site.
    if (!marketplaceHost && env.STUDIO && (url.pathname === "/goclip/app" || url.pathname === "/goclip/app/" || url.pathname.startsWith("/goclip/api/"))) {
      const target = new URL(`https://studio.golidee.com${url.pathname.startsWith("/goclip/api/") ? `/saas${url.pathname.slice("/goclip".length)}` : "/saas/goclip"}${url.search}`);
      return env.STUDIO.fetch(new Request(target, request), { redirect: "manual" });
    }

    // the first visit to GoClip: its welcome email leaves now, not with the next 10-minute round (owner 2026-12-29)
    if (url.pathname === "/goclip/welcome" && request.method === "GET")
      ctx.waitUntil(queueGoclip(env as never).then(() => drainOutbox(env as never)).catch((e) => console.log("welcome", String(e))));

    const film = url.pathname.match(/^\/films\/([a-z0-9-]{1,60})\.(mp4|jpg|srt)$/);
    if (film) return filmFile(request, env, film[1], film[2]);

    return handler.fetch(request, env, ctx);
  },
};

// Product films (owner 2026-12-23: never on YouTube, their home is golidee.com/films/<name>). The engine puts the film, its
// poster and its facts in golide-paid under films/; only that folder is ever served here, with ranges so phones can play it.
async function filmFile(request: Request, env: Env, name: string, kind: string): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });
  const key = `films/${name}.${kind}`;
  const head = await env.PAID?.head(key);
  if (!env.PAID || !head) return new Response("Not found", { status: 404 });
  // A 20-second sample is watched, never handed out (owner 2026-12-27): no download, and its address typed in a browser opens its page. A full
  // video (its own facts say so) keeps its download. Players, our own workflows and Studio read the file as before.
  if (kind === "mp4" && (new URL(request.url).searchParams.has("download") || request.headers.get("sec-fetch-dest") === "document")) {
    const facts = await (await env.PAID.get(`films/${name}.json`))?.json<{ format?: string }>().catch(() => null);
    if (facts?.format !== "full" && facts?.format !== "own") return new Response(null, { status: 302, headers: { location: `/films/${name}`, "cache-control": "no-store" } });
  }
  const size = head.size;
  const headers = new Headers({ "content-type": ({ mp4: "video/mp4", srt: "application/x-subrip" } as Record<string, string>)[kind] || "image/jpeg", "accept-ranges": "bytes", etag: head.httpEtag,
    "cache-control": `public, max-age=${kind === "jpg" ? 300 : 3600}`, "x-robots-tag": "noindex" });
  if (new URL(request.url).searchParams.has("download")) headers.set("content-disposition", `attachment; filename="${name}.${kind}"`);
  const asked = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (asked && (asked[1] || asked[2])) {
    const start = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]));
    const end = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    headers.set("content-range", `bytes ${start}-${end}/${size}`);
    headers.set("content-length", String(end - start + 1));
    const part = request.method === "HEAD" ? null : await env.PAID.get(key, { range: { offset: start, length: end - start + 1 } });
    return new Response(part?.body ?? null, { status: 206, headers });
  }
  headers.set("content-length", String(size));
  return new Response(request.method === "HEAD" ? null : (await env.PAID.get(key))?.body ?? null, { headers });
}

export default worker;
