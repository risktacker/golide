// Plain FAQ block with FAQPage schema (used on /pricing and /services).
export type QA = { q: string; a: string };

export default function Faq({ items, title = "Questions" }: { items: QA[]; title?: string }) {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
  return <section style={{ marginTop: 48 }} aria-labelledby="faq-title">
    <h2 id="faq-title">{title}</h2>
    <div style={{ display: "grid", gap: 10 }}>
      {items.map((i) => <details key={i.q} style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid color-mix(in srgb, currentColor 12%, transparent)" }}>
        <summary style={{ fontWeight: 700, cursor: "pointer" }}>{i.q}</summary>
        <p style={{ margin: "10px 0 0", opacity: .85, lineHeight: 1.55 }}>{i.a}</p>
      </details>)}
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
  </section>;
}

export const PRICING_FAQ: QA[] = [
  { q: "What is free on GOLIDE?", a: "The AI tool directory with real prices, every comparison and guide, the steps of all 12 workflows and the 3D icon kit. You only need a free account to download the kit." },
  { q: "What do I get with Pro?", a: "The exact AI prompt for every workflow step, the 12 printable workflow packs, the 3D icon video pack and every new block and template as it ships. $7 a month." },
  { q: "What do I get with Premium?", a: "Everything in Pro, plus we set up one workflow in your own accounts every month, a commercial licence for every GOLIDE 3D asset and answers from Esiah within 24 hours. $19 a month." },
  { q: "How do I cancel?", a: "Cancel any time from the Whop receipt email or by emailing hello@golidee.com. You keep access until the end of the 30 days you paid for." },
  { q: "How do I pay?", a: "By card, Apple Pay or Google Pay on Whop's secure payment page. In Zambia you can also pay by mobile money from the checkout page; access unlocks once we confirm the payment, usually within a few hours." },
  { q: "Can I get a refund?", a: "Yes. If something does not work as described, email hello@golidee.com within 7 days of paying and we refund you." },
];

export const SERVICES_FAQ: QA[] = [
  { q: "How long does a setup take?", a: "Starter (one workflow) is delivered in 3 days. Growth (three workflows and one automation) in 7 days. Custom builds get a written plan and a date before work starts." },
  { q: "How much does it cost?", a: "Starter is $49, Growth is $149, and custom websites, apps, dashboards and AI agents start with a $250 deposit that counts towards the final price." },
  { q: "How do we work together?", a: "You pay, tell us what you need in the brief, and we reply within 24 hours with questions and a plan. We work in your accounts, then hand over with a short video or call." },
  { q: "Do you work with businesses in Zambia?", a: "Yes. We are based in Lusaka. You can pay by mobile money and talk to us on WhatsApp." },
  { q: "What if I am not happy?", a: "We fix it until it does what we agreed. If we cannot agree a scope for a custom build, the deposit is refunded." },
];
