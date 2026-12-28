import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import b from "../biz.module.css";
import { newTab, opensNewTab } from "../new-tab";

type Service = { id: string; title: string; image: string; alt: string; text: string; price?: string; priceHref?: string; proof: string; proofLabel: string };
import { Footer, Header } from "../shared";
import { OFFERS } from "../offers";
import { whatsappLink } from "../contact-config";
import { VIDEOS } from "../films/films";
import Faq, { SERVICES_FAQ } from "../faq";
import TestimonialsBlock from "../testimonials-block";

// Services (owner 2026-12-03 redesign: "normal words", cards that make sense; AI playbooks taken off this page, it was
// never agreed). Three things GOLIDE can be hired for, each with work you can open. Pricing is by request.
const TITLE = "Explainer Videos, Websites and Dashboards in Lusaka, Zambia";
const DESCRIPTION = "Explainer videos, websites, web apps and data dashboards, made in Lusaka, Zambia for clients anywhere. Tell us what you need and get a clear price first.";

const services: Service[] = [
  { id: "videos", title: "Videos", image: "/services/videos.webp", alt: "Scenes from videos made by GOLIDE: an explainer, a clip on a phone and our 3D studio",
    text: "Your product or idea explained in a short animated video, with real screens, 3D and captions. Ready for YouTube, Instagram and TikTok.",
    price: `Short $${VIDEOS[0].priceUsd}, full video up to 5 minutes $${VIDEOS[1].priceUsd}`, priceHref: "/studio-work#order",
    proof: "/films", proofLabel: "Watch our product films" },
  { id: "web", title: "Websites and web apps", image: "/services/websites.webp", alt: "Pages of golidee.com on a computer and a phone, built by GOLIDE",
    text: "A fast site, store or app that shows up on Google. We build it, host it and keep it running. You are on one now.",
    price: "$250 to start, taken off your final price",
    proof: "/list-your-tool", proofLabel: "See another page we built" },
  { id: "data-analysis", title: "Data and dashboards", image: "/services/data.webp", alt: "A spreadsheet of 40 AI tools turned into a dashboard, from our own data",
    text: "We clean your spreadsheets or survey data and turn them into a report or a dashboard you can check any time.",
    price: "$250 to start, taken off your final price",
    proof: "/projects/malaria", proofLabel: "See a dashboard we built" },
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
    name: "GOLIDE", url: "https://golidee.com/services", description: DESCRIPTION, email: "studio@golidee.com", image: "https://golidee.com/dhis2-card.webp",
    address: { "@type": "PostalAddress", addressLocality: "Lusaka", addressCountry: "ZM" },
    areaServed: [{ "@type": "Country", name: "Zambia" }, { "@type": "Place", name: "Africa" }, { "@type": "Place", name: "Worldwide (remote)" }],
    founder: { "@id": "https://golidee.com/founder#person" }, parentOrganization: { "@id": "https://golidee.com/#organization" },
    hasOfferCatalog: { "@type": "OfferCatalog", name: "GOLIDE services", itemListElement: services.map((s) => ({
      "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.text, url: `https://golidee.com/services#${s.id}` } })) },
  };
  return <main className={`neo-site ${b.page}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <header className={`shell ${b.head}`}>
      <h1>We make it for you</h1>
      <p>Videos, websites and dashboards for businesses in Zambia and anywhere online. You know the price before we start.</p>
      <div className={b.row}>
        <a className={b.btn} href="mailto:studio@golidee.com?subject=Working%20with%20GOLIDE"><Mail size={17} aria-hidden="true"/> Tell us what you need</a>
        {whatsappLink("Hi GOLIDE, I need help with a project") && <a className={b.ghost} href={whatsappLink("Hi GOLIDE, I need help with a project")} target="_blank" rel="noopener">Chat on WhatsApp</a>}
      </div>
    </header>
    <section className={`shell ${b.rows}`} id="services">{services.map((s) => <article className={b.lane} id={s.id} key={s.id}>
      <div><h2>{s.title}</h2><p>{s.text}</p>{s.price && <p className={b.from}><Link href={s.priceHref || "/checkout/custom-build"}>{s.price}</Link></p>}
        <Link className={b.ghost} href={s.proof} {...newTab(s.proof)}>{s.proofLabel} {opensNewTab(s.proof) ? <ArrowUpRight size={15} aria-hidden="true"/> : <ArrowRight size={15} aria-hidden="true"/>}</Link></div>
      <Link className={b.cover} href={s.proof} {...newTab(s.proof)} tabIndex={-1} aria-hidden="true"><img src={s.image} alt={s.alt} width={1600} height={900} loading="lazy"/></Link>
    </article>)}</section>
    <section className={`shell ${b.sec}`} style={{ paddingTop: 90 }}>
      <h2>From your message to the finished work</h2>
      <ol className={b.line}>
        <li><b>Tell us what you need</b><span>Send files or examples if you have them.</span></li>
        <li><b>Get the price and the date</b><span>In writing. Nothing starts before you say yes.</span></li>
        <li><b>See it, change it, keep it</b><span>We fix it until it does what we agreed.</span></li>
      </ol>
    </section>
    <section className={`shell ${b.sec}`} id="packages" style={{ paddingTop: 90 }}>
      <h2>AI workflows, set up for you</h2>
      <div className={b.offers}>{OFFERS.filter((o) => o.lane === "service" && o.id !== "custom-build").map((o) => <Link key={o.id} data-glow className={b.offer} href={`/checkout/${o.id}`}>
        <h3>{o.name}</h3><p>{o.summary}</p><footer><b>${o.priceUsd}</b><ArrowRight size={19} aria-hidden="true"/></footer></Link>)}</div>
    </section>
    <section className={`shell ${b.last}`}><TestimonialsBlock /><Faq items={SERVICES_FAQ.filter((q) => !/^(How much|What if I am)/.test(q.q))} /></section>
    <Footer/>
  </main>;
}
