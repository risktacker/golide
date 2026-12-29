// The three memberships, said once (home and /pricing read this). Prices live in offers.ts.
import { offerById } from "./offers";
const usd = (id: string) => `$${offerById(id)!.priceUsd}`;
export type Plan = { id: "free" | "pro" | "premium"; name: string; price: string; per: string; line: string; adds: string; gets: string[]; cta: string; href: string };
export const PLANS: Plan[] = [
  { id: "free", name: "Free", price: "$0", per: "", line: "Find the right tool and follow the steps.", adds: "You get", cta: "Create free account", href: "/login?new=1&returnTo=%2Faccount",
    gets: ["40 AI tools with real prices, compared", "Every guide, and the steps of all 12 workflows", "One full workflow with every prompt", "Your saved tools and progress on every device", "The 3D icon kit"] },
  { id: "pro", name: "Pro", price: usd("pro"), per: "/month", line: "Do the job yourself, prompts in hand.", adds: "Everything in Free, and", cta: "Get Pro", href: "/checkout/pro",
    gets: ["The exact prompt for every step", "12 printable workflow packs", "The 3D icons as video files", "New blocks and templates as they ship"] },
  { id: "premium", name: "Premium", price: usd("premium"), per: "/month", line: "We set it up for you.", adds: "Everything in Pro, and", cta: "Get Premium", href: "/checkout/premium",
    gets: ["One workflow set up in your accounts, every month", "Commercial licence for our 3D", "Answers from Esiah within 24 hours"] },
];
