import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { TOOLS, WORKFLOWS } from "../ai/data";
import r from "../read.module.css";

export const metadata: Metadata = {
  title: "About GOLIDE",
  description: "GOLIDE is a Lusaka-based company that helps people pick the right AI tool for a job and get it working: a tool directory with real prices, workflows, Pro prompts and done-for-you setup.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return <main className={`neo-site ${r.page}`}><Header />
    <header className={r.head}>
      <p className={r.eyebrow}>About</p>
      <h1 className={r.title}>The right AI tool for the job.</h1>
      <p className={r.lede}>And the steps to get it working today.</p>
    </header>
    <article className={r.sheet}>
      <div className={r.prose}>
        <p>There are thousands of AI tools. Most people try a few, get an average result and stop. GOLIDE cuts that down to the tools worth using, shows what they really cost, and gives the exact steps.</p>
        <h2>What we do</h2>
        <ul>
          <li><Link href="/ai-tools">Directory</Link>: {TOOLS.length} AI tools with their real prices and limits.</li>
          <li><Link href="/workflows">Workflows</Link>: {WORKFLOWS.length} jobs done start to finish. Steps are free; prompts are Pro.</li>
          <li><Link href="/services">Done for you</Link>: videos, websites, dashboards, or a workflow set up in your accounts.</li>
          <li><Link href="/free">Free 3D</Link>: the animated icons from our videos.</li>
        </ul>
        <h2>How we stay honest</h2>
        <p>Every price carries the date we checked it. Every tool shows its limits. Some links are affiliate links; they never change a verdict. <Link href="/affiliate-disclosure">How we earn</Link>.</p>
        <h2>Who runs it</h2>
        <p><Link href="/founder">Esiah Kapinga</Link>, from Lusaka, Zambia. Software developer with a background in microbiology and data analysis. Clients in Zambia and worldwide.</p>
        <h2>Contact</h2>
        <p><a href="mailto:hello@golidee.com">hello@golidee.com</a> · <a href="https://wa.me/260770688389">WhatsApp</a></p>
      </div>
    </article>
    <Footer /></main>;
}
