import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Bot, Clapperboard, Dna, Table2 } from "lucide-react";

type Service = { icon: typeof Bot; id: string; title: string; field: string; image: string; text: string; proof?: string; proofLabel?: string; status?: string };
import { Footer, Header } from "../shared";

// Services (SEO, 2026-12-02; SYLA removed and AI playbooks added on the owner's word: SYLA is shown only on its project
// and portfolio pages until it is worked on): the work GOLIDE can be hired for, in the words buyers search ("data analysis and
// reporting", "dashboards", "research data analysis", "custom software", "automation", "explainer videos"), each
// backed by a real project. Honest scope: the malaria work is a DHIS2-style dashboard on WHO data, so it is described
// that way. Pricing is by request (no invented numbers).
const TITLE = "AI Playbooks, Data Analysis, Dashboards and Web Apps in Lusaka, Zambia";
const DESCRIPTION = "GOLIDE in Lusaka, Zambia: data analysis and reporting, dashboards and web apps, research data analysis in R and Python, bioinformatics, AI video editing and explainer videos, and AI playbooks for AI agents, automation and AI tools (coming soon). Remote across Africa and worldwide.";

const services: Service[] = [
  { icon: Table2, id: "data-analysis", title: "Data analysis and reporting", field: "Excel · R · Python · statistics", image: "/unicef.webp", proof: "/projects/child-mortality", proofLabel: "See the child mortality analysis in R",
    text: "Data cleaning, statistical analysis and clear reports from your spreadsheets, surveys or research data. For businesses, NGOs, students and researchers, including thesis and project data analysis." },
  { icon: BarChart3, id: "dashboards", title: "Dashboards, web apps and data visualisation", field: "Web dashboards · KPIs · health data · maps", image: "/dhis2-card.webp", proof: "/projects/malaria", proofLabel: "See the malaria surveillance dashboard",
    text: "Interactive web dashboards and web apps that turn reports into something people can explore: KPIs, trends, maps, data-quality checks and alerts. Includes health and programme dashboards in a DHIS2 style, built on sources such as the WHO data API." },
  { icon: Dna, id: "bioinformatics", title: "Bioinformatics and research support", field: "Sequence alignment · phylogenetics · MEGA", image: "/tinospora.webp", proof: "/projects/tinospora", proofLabel: "See the Tinospora phylogenetics study",
    text: "GenBank data retrieval, sequence alignment, phylogenetic trees (Maximum Likelihood, Neighbor-Joining) and write-ups, from a microbiologist who also writes software." },
{ icon: Bot, id: "ai-playbooks", title: "AI playbooks, AI agents and automation", field: "AI tools · AI agents · AI workflows", image: "/free/stills/hero-brain-clear.webp", status: "In development",
    text: "Step-by-step AI playbooks by role (founders, creators, marketers, analysts, operations): which AI tools and AI agents to use, the automation workflow, and every step written out, from content and video editing to research and reporting." },
  { icon: Clapperboard, id: "videos", title: "Explainer videos, AI video editing and 3D animation", field: "AI video editing · product videos · animated 3D", image: "/free/stills/glass-laptop-clear.webp", proof: "/free", proofLabel: "See our free animated 3D icons",
    text: "Short explainer and product videos made and edited with our own AI-assisted production pipeline, the same one behind the GOLIDE YouTube channel and our free 3D icons." },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["AI playbooks", "AI workflows", "AI agents", "AI automation", "AI tools", "AI video editing", "video editing", "web apps", "web developer Zambia", "data analysis services Zambia", "data analyst Lusaka", "dashboard developer Zambia", "data visualisation", "research data analysis", "thesis data analysis", "R data analysis", "bioinformatics services", "phylogenetic analysis", "custom software Zambia", "web app developer Lusaka", "workflow automation", "AI tools", "explainer videos", "health data dashboard", "DHIS2-style dashboard"],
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
      "@type": "Offer", ...(s.status ? { availability: "https://schema.org/PreOrder" } : {}), itemOffered: { "@type": "Service", name: s.title, description: s.text, url: `https://golidee.com/services#${s.id}` } })) },
  };
  return <main className="neo-site research-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <Header/>
    <section className="inner-hero shell">
      <p className="eyebrow"><span/> Work with GOLIDE</p>
      <h1>Data analysis, dashboards, web apps and AI <em>playbooks.</em></h1>
      <p>From Lusaka, Zambia, for clients here and anywhere remote. Tell us what you are trying to get done; every live service below links to work we have already built.</p>
      <p style={{ marginTop: 22 }}><a className="coming-link" href="mailto:hello@golidee.com?subject=Working%20with%20GOLIDE">Email hello@golidee.com <ArrowRight size={15}/></a></p>
    </section>
    <section className="research-grid shell">{services.map(({ icon: Icon, ...s }) => <article className="research-card" id={s.id} key={s.id}>
      <div className="research-visual"><img className="raw-fill" src={s.image} alt={s.title} loading="lazy"/></div>
      <div className="research-body">
        <div className="research-meta"><span>{s.field}</span><Icon size={20}/></div>
        <h2>{s.title}</h2>
        <p>{s.text}</p>
        {s.proof ? <Link className="coming-link" href={s.proof}>{s.proofLabel} <ArrowRight size={15}/></Link> : <span className="coming-link">{s.status}</span>}
      </div>
    </article>)}</section>
    <section className="research-note shell"><span>How it works</span><p>Email what you need and any files or examples. You get a plain reply with the scope, timeline and price before any work starts. Payment is agreed per project.</p></section>
    <Footer/>
  </main>;
}
