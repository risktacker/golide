import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Beaker, Database, Dna } from "lucide-react";
import { Footer, Header } from "../shared";

export const metadata: Metadata = { title: "Scientific Research & Data Intelligence", description: "Explore GOLIDE research in public-health data, bioinformatics and scientific computing.", alternates: { canonical: "/research" }, robots: { index: false, follow: true }, openGraph: { url: "/research", images: ["/tinospora.webp"] } };

const work = [
  { icon: Database, title: "Malaria facility intelligence", field: "Public health data", image: "/dhis2-card.webp", href: "/projects/malaria", text: "A DHIS2-style system integrating WHO data with facility monitoring, KPI tracking, quality checks and automated alerting." },
  { icon: Dna, title: "Tinospora phylogenetics", field: "Computational biology", image: "/tinospora.webp", href: "/projects/tinospora", text: "An analysis of genetic relationships and divergence using GenBank sequences, alignment and phylogenetic reconstruction." },
  { icon: Beaker, title: "Child mortality patterns", field: "Global health", image: "/unicef.webp", href: "/projects/child-mortality", text: "R-based analysis of UNICEF and World Bank datasets exploring mortality trends, fertility, GDP and regional inequality." },
];

export default function ResearchPage(){return <main className="neo-site research-page"><Header/><section className="inner-hero shell"><p className="eyebrow"><span/> GOLIDE Research</p><h1>Evidence should<br/><em>move.</em></h1><p>Research, dashboards and computational work built to move information from static reports into systems people can explore and use.</p></section><section className="research-grid shell">{work.map(({icon:Icon,...item},i)=><article className="research-card" key={item.title}><div className="research-visual"><img className="raw-fill" src={item.image+"?v=20260907-final"} alt={item.title} loading="lazy"/></div><div className="research-body"><div className="research-meta"><span>0{i+1} / {item.field}</span><Icon size={20}/></div><h2>{item.title}</h2><p>{item.text}</p><Link className="coming-link" href={item.href}>Read the case study <ArrowRight size={15}/></Link></div></article>)}</section><section className="research-note shell"><span>Research direction</span><p>Emerging infectious diseases, structural biology and computational surveillance - connected by one question: how can better information produce earlier, smarter action?</p></section><Footer/></main>}
