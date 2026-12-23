import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Footer, Header } from "../shared";
import Flipbook, { type Leaf } from "../flipbook";
import { TOOLS } from "../ai/data";
import { PRICES_CHECKED, profileOf, startingPrice } from "../ai/profiles";
import ToolLogo from "../ai/logo";
import { partnerIds } from "../golide-growth";
import b from "../biz.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Affiliate Disclosure", description: "How GOLIDE earns money from tool links, and how that affects (and does not affect) our reviews.", alternates: { canonical: "/affiliate-disclosure" } };

export default async function AffiliateDisclosure() {
  const partners = await partnerIds().catch(() => [] as string[]);
  const paid = TOOLS.find((t) => partners.includes(t.id)), tool = paid ?? TOOLS.find((t) => t.id === "canva")!, p = profileOf(tool.id)!;
  const leaves: Leaf[] = [
    { id: "how", name: "How we earn", body: <div className={b.leaf}>
      <h2>You click, they pay us, you pay the same.</h2>
      <div className={b.flow}>
        <div><b>You</b>open a tool from our page</div><ArrowRight size={18} aria-hidden="true" />
        <div><b>The tool</b>same price for you</div><ArrowRight size={18} aria-hidden="true" />
        <div><b>GOLIDE</b>gets a commission</div>
      </div>
      <p>Only some links work this way, and only if you buy. Sometimes the link also gives you a discount or a longer trial.</p>
    </div> },
    { id: "what-you-see", name: "How you can tell", body: <div className={b.leaf}>
      <h2>A tool that pays us says Partner.</h2>
      <div className={b.window}><div className={b.inner}>
        <div className={b.tool}><ToolLogo tool={tool} size="big" /><div><b>{tool.name}</b><span>{tool.category}</span></div><em>Partner</em></div>
        <p style={{ fontSize: 14.5 }}>From {startingPrice(p) || "free"}. Checked {PRICES_CHECKED} on {new URL(p.pricing.source).hostname.replace("www.", "")}.</p>
      </div></div>
      <p>{paid ? "" : "An example of the label. "}Partners are listed first. Paid and featured listings are always labelled too.</p>
    </div> },
    { id: "never", name: "What money can't change", body: <div className={b.leaf}>
      <h2>The review stays the same.</h2>
      <ul className={b.ticks}>
        <li>Prices come from the tool&apos;s own pricing page, with the date we checked.</li>
        <li>Pros, cons and limits stay on the page, partner or not.</li>
        <li>Tools that pay nothing keep the same full page.</li>
      </ul>
      <p>What the money does: it keeps the directory, the comparisons and the workflow steps free.</p>
    </div> },
    { id: "links", name: "What a click records", body: <div className={b.leaf}>
      <h2>We count the click. We don&apos;t sell your data.</h2>
      <p>Tool links go through <b>golidee.com/go/{tool.id}</b>, so we can see which tools readers choose. More in our <Link href="/privacy" style={{ color: "inherit" }}>privacy page</Link>.</p>
      <a className={b.btn} href="mailto:partners@golidee.com?subject=How%20GOLIDE%20earns"><Mail size={17} aria-hidden="true" />Ask us anything</a>
    </div> },
  ];
  return <main className={`neo-site ${b.page}`}><Header />
    <header className={`shell ${b.head}`} style={{ maxWidth: 1040 }}>
      <h1>How we earn</h1>
      <p>Some links to AI tools and other products are affiliate links: if you buy, the company may pay GOLIDE a commission.</p>
    </header>
    <Flipbook leaves={leaves} label="Pages" />
    <div data-book-after><div style={{ height: 90 }} />
    <Footer /></div></main>;
}
