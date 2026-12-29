// Google Analytics, Google Ads and the Meta pixel (owner 2026-12-29: "we need google analytics, meta pixels and ad tracker").
// They measure; they show no ads (an ad needs its own box in a page, and there is none). Nothing of theirs loads before "Accept".
// The ids are public (they stand in every page's source), not keys. An empty id = that one is off; all empty = no cookie question.
export const TRACKING = { ga: "G-M964W103R4", ads: "", meta: "235462278080642" };
export const TRACKING_ON = Object.values(TRACKING).some(Boolean);

const COOKIE = "golide-consent", DAYS = 180;
/** Sign-in and admin pages are never measured: their addresses can carry one-time codes. */
const PRIVATE = /^\/(auth|login|admin|api)(\/|$)/;
type Tag = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; push?: unknown; loaded?: boolean; version?: string };
type Win = Window & { dataLayer?: unknown[]; gtag?: Tag; fbq?: Tag; _fbq?: Tag };

const domain = () => /(^|\.)golidee\.com$/.test(location.hostname) ? ";domain=.golidee.com;Secure" : "";
export function readConsent(): "yes" | "no" | "" {
  return (document.cookie.match(/(?:^|; )golide-consent=(yes|no)/)?.[1] as "yes" | "no" | undefined) || "";
}
export function saveConsent(answer: "yes" | "no") {
  const before = readConsent();
  document.cookie = `${COOKIE}=${answer};path=/;max-age=${DAYS * 86400};SameSite=Lax${domain()}`;
  if (answer === "yes") return startTags();
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => /^(_ga|_gid|_gcl|_fbp|_fbc)/.test(n)))
    for (const d of ["", domain()]) document.cookie = `${name}=;path=/;max-age=0${d}`;
  if (before === "yes") location.reload(); // what already loaded stops only with the page
}

function script(src: string) { const s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }

let started = false;
export function startTags() {
  if (started || !TRACKING_ON || window.top !== window || readConsent() !== "yes" || PRIVATE.test(location.pathname)) return;
  started = true;
  const w = window as Win, google = [TRACKING.ga, TRACKING.ads].filter(Boolean);
  if (google.length) {
    w.dataLayer = w.dataLayer || [];
    // Google reads the raw `arguments` object, not an array
    w.gtag = function () { w.dataLayer!.push(arguments); } as Tag; // eslint-disable-line prefer-rest-params
    w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    w.gtag("js", new Date());
    for (const id of google) w.gtag("config", id);
    script(`https://www.googletagmanager.com/gtag/js?id=${google[0]}`);
  }
  if (TRACKING.meta) {
    const f = function (...args: unknown[]) { if (f.callMethod) f.callMethod(...args); else f.queue!.push(args); } as Tag;
    f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
    w.fbq = f; w._fbq = f;
    f("set", "autoConfig", false, TRACKING.meta); // it would read buttons and forms by itself
    f("init", TRACKING.meta); f("track", "PageView");
    script("https://connect.facebook.net/en_US/fbevents.js");
  }
}

// What we want to know, in each one's own words. Never a name, an email or anything typed.
const NAMES = { lead: ["generate_lead", "Lead"], signup: ["sign_up", "CompleteRegistration"], checkout: ["begin_checkout", "InitiateCheckout"], purchase: ["purchase", "Purchase"] } as const;
/** `once` counts it one time in this browser (an order's page can be opened again). */
export function tell(what: keyof typeof NAMES, data: { item?: string; usd?: number; once?: string } = {}) {
  try {
    startTags();
    if (!started) return;
    const key = data.once && `golide-told-${what}-${data.once}`;
    if (key) { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); }
    const w = window as Win, [g, m] = NAMES[what], money = data.usd === undefined ? {} : { value: data.usd, currency: "USD" };
    w.gtag?.("event", g, { ...money, ...(what === "purchase" && data.once ? { transaction_id: data.once } : {}), ...(data.item ? { items: [{ item_id: data.item, price: data.usd, quantity: 1 }] } : {}) });
    w.fbq?.("track", m, { ...money, ...(data.item ? { content_ids: [data.item], content_type: "product" } : {}) }, data.once ? { eventID: `${what}-${data.once}` } : undefined);
  } catch { /* measuring never breaks a page */ }
}
