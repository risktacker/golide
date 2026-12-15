import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../shared";
import { TOOLS, WORKFLOWS } from "../ai/data";
import styles from "../ai/ai.module.css";

export const metadata: Metadata = {
  title: "About GOLIDE",
  description: "GOLIDE is a Lusaka-based company that helps people pick the right AI tool for a job and get it working: a tool directory with real prices, workflows, Pro prompts and done-for-you setup.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return <main className={`neo-site ${styles.page}`}><Header />
    <article className="shell" style={{ paddingBlock: "48px 110px", maxWidth: 780, lineHeight: 1.65 }}>
      <h1>About GOLIDE</h1>
      <p><b>GOLIDE helps you pick the right AI tool for a job and get it working.</b> There are thousands of AI tools. Most people try a few, get an average result and give up. We cut that down to the tools worth using, show what they really cost, and show the exact steps to get the job done.</p>
      <h2>What we do</h2>
      <ul>
        <li><b>The directory (free):</b> {TOOLS.length} AI tools with prices checked on each official page, pros, cons and side-by-side comparisons.</li>
        <li><b>Workflows (free steps, Pro prompts):</b> {WORKFLOWS.length} jobs done start to finish, from a faceless YouTube video to a first app.</li>
        <li><b>Done for you (Premium and services):</b> we set the workflow up in your own accounts.</li>
        <li><b>Free 3D icons and the GOLIDE Studio:</b> the animated icons and explainer videos we make, shared for your own work.</li>
      </ul>
      <h2>How we stay honest</h2>
      <p>Prices come from official pages with the date we checked them. Every tool shows its limits. Some links are affiliate links; that never changes a verdict, and paid listings are labelled. <Link href="/affiliate-disclosure">How we earn money</Link>.</p>
      <h2>Who runs it</h2>
      <p>GOLIDE is run from Lusaka, Zambia by <Link href="/founder">Esiah Kapinga</Link>, a software developer with a background in microbiology and data analysis. We work with clients in Zambia and worldwide, remotely.</p>
      <h2>Contact</h2>
      <p>Email <a href="mailto:hello@golidee.com">hello@golidee.com</a> · WhatsApp <a href="https://wa.me/260770688389">+260 770 688 389</a> · Lusaka, Zambia</p>
      <p><Link href="/pricing">Free, Pro and Premium</Link> · <Link href="/services">Services</Link> · <Link href="/ai-tools">AI tools</Link></p>
    </article><Footer /></main>;
}
