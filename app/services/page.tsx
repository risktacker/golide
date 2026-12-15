import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clapperboard, Globe, Mail, Table2 } from "lucide-react";
import styles from "./services.module.css";

type Service = { icon: typeof Globe; id: string; title: string; field: string; image: string; text: string; proof?: string; proofLabel?: string; status?: string };
import { Footer, Header } from "../shared";
import { OFFERS } from "../offers";
import { whatsappLink } from "../contact-config";
import Faq, { SERVICES_FAQ } from "../faq";
import TestimonialsBlock from "../testimonials-block";

// Services (owner 2026-12-03 redesign: "normal words", cards that make sense; AI playbooks taken off this page, it was
// never agreed). Three things GOLIDE can be hired for, each with work you can open. Pricing is by request.
const TITLE = "Explainer Videos, Websites and Dashboards in Lusaka, Zambia";
const DESCRIPTION = "GOLIDE in Lusaka, Zambia makes explainer and product videos, websites and web apps, and data dashboards for clients in Zambia and anywhere online. Tell us what you need and get a clear price first.";

const services: Service[] = [
  { icon: Clapperboard, id: "videos", title: "Videos", field: "Explainer videos, product videos, 3D animation", image: "",
    text: "Short videos that explain your product or idea, with 3D animation and captions, ready for YouTube, Instagram and TikTok.",
    proof: "/free", proofLabel: "See our 3D animation" },
  { icon: Globe, id: "web", title: "Websites and web apps", field: "Websites, online stores, web apps", image: "",
    text: "A fast website, online store or web app that shows up on Google. We build it, host it and keep it running.",
    proof: "https://marketplace.golidee.com/", proofLabel: "See a site we built" },
  { icon: Table2, id: "data-analysis", title: "Data and dashboards", field: "Excel, R, Python, dashboards", image: "",
    text: "We clean your spreadsheets or survey data, find what it says, and give you a clear report or a dashboard you can check any time.",
    proof: "/research", proofLabel: "See a dashboard we made" },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["AI video editing", "explainer videos", "3D animation", "website developer Zambia", "web apps", "web developer Lusaka", "online store", "data analysis", "dashboards"],
  alternates: { canonical: "/services" },
  openGraph: { url: "/services", title: `${TITLE} | GOLIDE`, description: DESCRIPTION, images: ["/dhis2-card.webp"] },
};

export default function ServicesPage() {
  const data = {
    "@context": "https://schema.org", "@type": "ProfessionalService", "@id": "https://golidee.com/services#service",
    name: "GOLIDE", url: "https://golidee.com/services", description: DESCRIPTION, email: "hello@golidee.com", image: "https://golidee.com/dhis2-card.webp",
    address: { "@type": "PostalAddress", addressLocality: "Lusaka", addressCountry: "ZM" },
    areaServed: [{ "@type": "Country", name: "Zambia" }, { "@type": "Place", name: "Africa" }, { "@type": "Place", name: "Worldwide (remote)" }],
    founder: { "@id": "https://golidee.com/founder#person" }, parentOrganization: { "@id": "https://golidee.com/#organization" },
    hasOfferCatalog: { "@type": "OfferCatalog", name: "GOLIDE services", itemListElement: services.map((s) => ({
      "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.text, url: `https://golidee.com/services#${s.id}` } })) },
  };
  return <main className="neo-site">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <section className={`shell ${styles.hero}`}>
      <p className={styles.kicker}>Work with GOLIDE</p>
      <h1 className={styles.title}>We make videos, websites and dashboards for your business.</h1>
      <p className={styles.lead}>Based in Lusaka, Zambia. We work with clients here and anywhere online.</p>
      <div className={styles.actions}>
        <a className={styles.primary} href="mailto:hello@golidee.com?subject=Working%20with%20GOLIDE"><Mail size={17} aria-hidden="true"/> Email us</a>
        <a className={styles.secondary} href="#services">See what we do</a>
      </div>
    </section>
    <section className={`shell ${styles.grid}`} id="services">{services.map(({ icon: Icon, ...s }) => <article className={styles.card} id={s.id} key={s.id}>
      <span className={styles.icon}><Icon size={22} aria-hidden="true"/></span>
      <h2>{s.title}</h2>
      <p className={styles.field}>{s.field}</p>
      <p>{s.text}</p>
      {s.proof && <Link className={styles.proof} href={s.proof}>{s.proofLabel} <ArrowRight size={15} aria-hidden="true"/></Link>}
    </article>)}</section>
    <section className={`shell ${styles.steps}`} id="packages">
      <h2>Fixed-price packages</h2>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", margin: "12px 0 8px" }}>
        {OFFERS.filter((o) => o.lane === "service").map((o) => <div key={o.id} className={styles.card} style={{ display: "grid", gap: 8 }}>
          <h3 style={{ margin: 0 }}>{o.name}</h3><b style={{ fontSize: "1.4rem" }}>${o.priceUsd}</b><p style={{ margin: 0 }}>{o.summary}</p>
          <Link className={styles.primary} href={`/checkout/${o.id}`}>Start now <ArrowRight size={15} aria-hidden="true"/></Link>
        </div>)}
      </div>
      {whatsappLink("Hi GOLIDE, I need help with a project") && <a className={styles.secondary} href={whatsappLink("Hi GOLIDE, I need help with a project")} target="_blank" rel="noopener">Chat on WhatsApp</a>}
    </section>
    <section className={`shell ${styles.steps}`}>
      <h2>How it works</h2>
      <ol>
        <li><b>Tell us what you need.</b> Email us with any files or examples.</li>
        <li><b>Get a clear price.</b> You get the scope, timeline and price before any work starts.</li>
        <li><b>We make it.</b> You see it, ask for changes, and it is yours.</li>
      </ol>
      <a className={styles.primary} href="mailto:hello@golidee.com?subject=Working%20with%20GOLIDE"><Mail size={17} aria-hidden="true"/> hello@golidee.com</a>
      <TestimonialsBlock />
      <Faq items={SERVICES_FAQ} />
    </section>
    <Footer/>
  </main>;
}
