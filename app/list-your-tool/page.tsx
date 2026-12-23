import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer, Header } from "../shared";
import { offerById } from "../offers";
import { TOOLS, WORKFLOWS } from "../ai/data";
import { profileOf } from "../ai/profiles";
import ToolLogo from "../ai/logo";
import b from "../biz.module.css";

export const metadata: Metadata = {
  title: "List Your AI Tool on GOLIDE",
  description: "Get your AI tool in front of creators, founders and freelancers choosing a tool for a job. Reviewed tool page, workflows, comparisons and a monthly click report.",
  alternates: { canonical: "/list-your-tool" },
};

// Paid listings (operating plan, lane 3). Checkout goes through /checkout/listing or /checkout/featured.
export default function ListYourTool() {
  const listing = offerById("listing")!, featured = offerById("featured")!;
  const tool = TOOLS.find((t) => t.id === "elevenlabs")!, p = profileOf(tool.id)!;
  const used = WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === tool.id)).length;
  return <main className={`neo-site ${b.page}`}><Header />
    <section className={`shell ${b.split}`}>
      <div className={b.head}>
        <h1>Be the tool they pick</h1>
        <p>People come to GOLIDE with a job to do and choose between {TOOLS.length} AI tools. We write yours a full page and put it in that choice.</p>
        <div className={b.row}><Link className={b.btn} href="/checkout/listing">Get listed, ${listing.priceUsd}</Link><Link className={b.ghost} href={`/ai-tools/${tool.id}`}>Open a real page</Link></div>
      </div>
      <div className={b.window} aria-label={`What a listing looks like: ${tool.name}`}>
        <div className={b.bar} aria-hidden="true"><i /><i /><i /><span>golidee.com/ai-tools/{tool.id}</span></div>
        <div className={b.inner}>
          <div className={b.tool}><ToolLogo tool={tool} size="big" /><div><b>{tool.name}</b><span>{tool.bestFor}</span></div></div>
          <div className={b.prices}>{p.pricing.plans.slice(0, 3).map(([n, c]) => <div key={n}><b>{c}</b>{n}</div>)}</div>
          <div className={b.two}><div><b>Good</b><p>{p.pros[0]}</p></div><div><b>Limit</b><p>{p.limits[0] ?? p.cons[0]}</p></div></div>
          <p className={b.soft} style={{ margin: 0, fontSize: 14.5 }}>Used in {used} of our workflows</p>
        </div>
      </div>
    </section>

    <section className={`shell ${b.sec}`} style={{ paddingTop: 90 }}>
      <h2>Live within 24 hours</h2>
      <ol className={b.line}>
        <li><b>You pay and name the tool</b><span>Its name and website are enough.</span></li>
        <li><b>We write the page</b><span>You check the facts before it goes live.</span></li>
        <li><b>It joins the right jobs</b><span>Matching workflows and comparisons, then a click report each month.</span></li>
      </ol>
    </section>

    <section className={`shell ${b.sec} ${b.last}`} style={{ paddingTop: 80 }}>
      <h2>Two ways in</h2>
      <div className={b.pair}>
        {[listing, featured].map((o) => <div data-glow key={o.id} className={b.plan}>
          <h3>{o.id === "listing" ? "Listing" : "Featured"}</h3>
          <div className={b.cost}>${o.priceUsd}<small>{o.interval === "month" ? "/month" : "once"}</small></div>
          <p>{o.id === "listing" ? "The page above, for your tool." : "The listing, and first place in your category."}</p>
          <ul className={b.ticks}>{(o.id === "listing" ? ["Features, real prices, pros and limits", "A place in matching workflows and comparisons", "Monthly click report"] : ["Everything in a listing", "First in its category and on the AI Tools page", "In the Monday email"]).map((i) => <li key={i}>{i}</li>)}</ul>
          <Link className={o.id === "listing" ? b.ghost : b.btn} style={{ marginTop: 18 }} href={`/checkout/${o.id}`}>{o.id === "listing" ? "Get listed" : "Get featured"} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>)}
      </div>
      <p className={`${b.fine} ${b.text}`}>Money buys the page and the place, never the verdict, and a featured place is labelled. Questions: <a href="mailto:partners@golidee.com?subject=Listing%20my%20AI%20tool">partners@golidee.com</a></p>
    </section><Footer /></main>;
}
