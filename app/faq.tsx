import f from "./faq.module.css";

// Plain FAQ block with FAQPage schema (used on /pricing and /services).
export type QA = { q: string; a: string };

export default function Faq({ items, title = "Questions" }: { items: QA[]; title?: string }) {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
  return <section className={f.faq} aria-labelledby="faq-title">
    <h2 id="faq-title">{title}</h2>
    <div>{items.map((i) => <details key={i.q}><summary>{i.q}</summary><p>{i.a}</p></details>)}</div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
  </section>;
}

export const PRICING_FAQ: QA[] = [
  { q: "What is free on GOLIDE?", a: "The AI tool directory with real prices, every comparison and guide, the steps of all 12 workflows and the 3D icon kit. A free account opens all of it, takes a few seconds and needs no card." },
  { q: "What do I get with Pro?", a: "The exact AI prompt for every workflow step, the 12 printable workflow packs, the 3D icon video pack and every new block and template as it ships. $7 a month." },
  { q: "What do I get with Premium?", a: "Everything in Pro, plus we set up one workflow in your own accounts every month, a commercial licence for every GOLIDE 3D asset and answers from Esiah within 24 hours. $19 a month." },
  { q: "How do I cancel?", a: "Cancel any time from the Whop receipt email or by emailing billing@golidee.com. You keep access until the end of the 30 days you paid for." },
  { q: "How do I pay?", a: "By card, Apple Pay or Google Pay on Whop's secure payment page. Mobile money (Airtel, MTN, Zamtel) is coming soon." },
  { q: "Can I get a refund?", a: "Yes. If something does not work as described, email billing@golidee.com within 7 days of paying and we refund you." },
];

export const SERVICES_FAQ: QA[] = [
  { q: "How long does a setup take?", a: "Starter (one workflow) is delivered in 3 days. Growth (three workflows and one automation) in 7 days. Custom builds get a written plan and a date before work starts." },
  { q: "How much does it cost?", a: "Starter is $49, Growth is $149, and custom websites, apps, dashboards and AI agents start with a $250 deposit that counts towards the final price." },
  { q: "How do we work together?", a: "You pay, tell us what you need in the brief, and we reply within 24 hours with questions and a plan. We work in your accounts, then hand over with a short video or call." },
  { q: "Do you work with businesses in Zambia?", a: "Yes. We are based in Lusaka. Talk to us on WhatsApp; mobile money payment is coming soon." },
  { q: "What if I am not happy?", a: "We fix it until it does what we agreed. If we cannot agree a scope for a custom build, the deposit is refunded." },
];
