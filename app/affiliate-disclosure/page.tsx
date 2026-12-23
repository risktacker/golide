import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import styles from "../legal.module.css";

export const metadata: Metadata = { title: "Affiliate Disclosure", description: "How GOLIDE earns money from tool links, and how that affects (and does not affect) our reviews.", alternates: { canonical: "/affiliate-disclosure" } };

export default function AffiliateDisclosure() {
  return <main className={`neo-site ${styles.page ?? ""}`}><Header />
    <article className="shell" style={{ paddingBlock: "48px 100px", maxWidth: 760 }}>
      <h1>Affiliate disclosure</h1>
      <p>Some links on GOLIDE to AI tools and other products are affiliate links. If you click one and buy, the company may pay GOLIDE a commission. You pay the same price; sometimes the link also gives you a discount or a longer trial.</p>
      <h2>What this changes</h2>
      <p>It lets us keep the directory, the comparisons, the workflows and the packs free.</p>
      <h2>What it does not change</h2>
      <ul>
        <li>Prices on our pages come from each tool&apos;s official pricing page, with the date we checked them.</li>
        <li>Pros, cons and limitations stay on every page, whether or not a tool pays us.</li>
        <li>Tools that pay us are marked Partner and listed first. Being a partner does not change what we write about a tool, and every other tool stays in the directory with the same full page.</li>
        <li>Paid or featured listings are always labelled as such.</li>
      </ul>
      <h2>Links</h2>
      <p>Outbound tool links go through golidee.com/go/&lt;tool&gt; so we can count which tools readers choose. We do not sell your data.</p>
      <p>Questions: <a href="mailto:partners@golidee.com">partners@golidee.com</a></p>
    </article><Footer /></main>;
}
