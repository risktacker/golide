// GOLIDE's own price list (owner, 15 Dec 2026: "Whop can be the pay checkpoint, not packages"). Everything sold on
// golidee.com is defined here. At checkout the server sends Whop an inline plan built from this entry, so nothing has to
// be set up by hand in the Whop dashboard. Change a price here and the next checkout uses it.
//   entitlement: what the buyer unlocks on golidee.com (checked with hasEntitlement in golide-pay.ts)
//   interval: "once" = one payment; "month" = renews every 30 days until cancelled
export type Offer = {
  id: string; name: string; lane: "product" | "membership" | "listing" | "service" | "goclip";
  priceUsd: number; interval: "once" | "month"; entitlement: string; summary: string; includes: string[];
  // Days of access for a one-time purchase; omit for lifetime.
  accessDays?: number;
};

export const OFFERS: Offer[] = [
  { id: "pro", name: "GOLIDE Pro", lane: "membership", priceUsd: 7, interval: "month", entitlement: "pro",
    summary: "Every prompt, every pack and every premium asset on GOLIDE.",
    includes: ["Every AI prompt in all 12 workflows", "The 12 printable workflow packs (steps, prompts, checklist)", "The 3D icon video pack (transparent WebM, green-screen MP4, 2K PNG)", "Every new 3D block and video template as it ships"] },
  { id: "premium", name: "GOLIDE Premium", lane: "membership", priceUsd: 19, interval: "month", entitlement: "premium",
    summary: "Everything in Pro, plus we set up one workflow for you every month.",
    includes: ["Everything in Pro", "One workflow set up in your accounts each month", "Commercial licence for every GOLIDE 3D asset", "Priority answers from Esiah within 24 hours"] },
  { id: "video-pack", name: "3D Icon Video Pack", lane: "product", priceUsd: 4.99, interval: "once", entitlement: "video-pack",
    summary: "All 22 GOLIDE 3D icons as editor-ready video files.",
    includes: ["Transparent WebM, green-screen MP4 and 2K PNG for every icon", "6-second loops for CapCut, Premiere and DaVinci", "Free updates to this pack"] },
  { id: "listing", name: "List your AI tool", lane: "listing", priceUsd: 29, interval: "once", entitlement: "listing",
    summary: "A full tool page in the GOLIDE directory, reviewed and published within 24 hours.",
    includes: ["Tool page with features, real prices, pros and cons", "Added to matching workflows and comparisons", "Monthly click report"] },
  { id: "featured", name: "Featured listing", lane: "listing", priceUsd: 79, interval: "month", entitlement: "featured",
    summary: "Top placement in your category, labelled Featured.",
    includes: ["Everything in a listing", "Top slot in its category and on the AI Tools page", "Featured in the Monday email", "Monthly click report"] },
  { id: "setup-starter", name: "Workflow setup: Starter", lane: "service", priceUsd: 49, interval: "once", entitlement: "service",
    summary: "We set up one GOLIDE workflow for you, end to end, in 3 days.",
    includes: ["One workflow from the GOLIDE list, set up in your accounts", "Prompts tuned to your business", "A 20-minute handover call or video"] },
  { id: "setup-growth", name: "Workflow setup: Growth", lane: "service", priceUsd: 149, interval: "once", entitlement: "service",
    summary: "Three workflows plus one automation, in 7 days.",
    includes: ["Three workflows set up and tested", "One automation (Zapier, Make or n8n)", "Two weeks of fixes after delivery"] },
  { id: "custom-build", name: "Custom build deposit", lane: "service", priceUsd: 250, interval: "once", entitlement: "service",
    summary: "Deposit for a website, web app, dashboard or AI agent. Scope and final price agreed before work starts.",
    includes: ["Scoping call and written plan", "Deposit counts towards the final price", "Refunded if we cannot agree a scope"] },
  // GoClip (owner 2026-12-23). What each plan gives is counted in Studio (golide-content-engine worker/goclip-saas.js PLANS
  // and PACKS): keep the ids, prices and minutes equal there. Sold only while GoClip is open (golide-goclip.ts).
  { id: "goclip-starter", name: "GoClip Starter", lane: "goclip", priceUsd: 15, interval: "month", entitlement: "goclip-starter",
    summary: "150 minutes of video a month, every clip edited.",
    includes: ["150 minutes of long video a month", "As many clips as the video holds, every one edited", "No GoClip tag on your clips", "2 videos at the same time", "Unused minutes stay one more month"] },
  { id: "goclip-pro", name: "GoClip Pro", lane: "goclip", priceUsd: 49, interval: "month", entitlement: "goclip-pro",
    summary: "300 minutes of video a month, every clip edited.",
    includes: ["300 minutes of long video a month", "As many clips as the video holds, every one edited", "No GoClip tag on your clips", "5 videos at the same time", "Unused minutes stay one more month"] },
  { id: "goclip-minutes-100", name: "GoClip: 100 more minutes", lane: "goclip", priceUsd: 10, interval: "once", entitlement: "goclip-minutes",
    summary: "100 more minutes of video that never expire.",
    includes: ["100 minutes of long video", "Every clip edited", "They never expire", "Work with any plan"] },
  // The $1 trial of the whole payment path (owner 2026-12-27): a real Starter month for his own test account only (golide-pay.ts forSale), taken out after it.
  { id: "goclip-starter-test", name: "GoClip Starter, payment test", lane: "goclip", priceUsd: 1, interval: "month", entitlement: "goclip-starter",
    summary: "The Starter plan for $1, to test the payment.",
    includes: ["150 minutes of long video a month", "As many clips as the video holds, every one edited", "No GoClip tag on your clips", "2 videos at the same time"] },
];

export const offerById = (id: string) => OFFERS.find((o) => o.id === id);
