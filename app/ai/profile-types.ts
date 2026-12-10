// One tool in depth (owner 2026-12-10). Plans are [name, price, what it adds]; features and users are [name, text];
// uses are [title, how, outcome].
export type Profile = {
  tagline: string;
  pricing: { model: "Free" | "Freemium" | "Paid"; source: string; plans: [string, string, string][] };
  features: [string, string][];
  users: [string, string][];
  uses: [string, string, string][];
  platforms: string[];
  pros: string[]; cons: string[]; limits: string[];
  tip: string;
};
