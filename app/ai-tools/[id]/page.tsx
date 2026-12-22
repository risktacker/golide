import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowUpRight, BadgeDollarSign, Blocks, CheckCircle2, CircleHelp, Compass, Layers, ListChecks,
  Rocket, Sparkles, Target, ThumbsUp, Users, Workflow as Flow } from "lucide-react";
import { Footer, Header } from "../../shared";
import { TOOLS, WORKFLOWS, partnersFirst, toolById, toolLink } from "../../ai/data";
import { partnerIds } from "../../golide-growth";
import { PRICES_CHECKED, PROFILES, startingPrice } from "../../ai/profiles";
import ToolLogo from "../../ai/logo";
import { CompareButton, CompareTray, SaveButton, ShareButton } from "../../ai/library";
import LeadCapture from "../../upsell";
import styles from "../../ai/ai.module.css";

// One tool in depth (owner 2026-12-10: "depth is value", the Futurepedia tool page as the model; every word is ours).
// No star ratings: we have no reviews to count, so we do not show numbers we cannot stand behind.
export const dynamic = "force-dynamic";

export function generateStaticParams() { return TOOLS.map((t) => ({ id: t.id })); }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = TOOLS.find((x) => x.id === id);
  if (!t) return {};
  const p = PROFILES[t.id];
  return { title: `${t.name} Review 2026: Pricing, Features, Pros and Cons`,
    description: `${p?.tagline || t.does} Pricing ${p ? p.pricing.plans.map((x) => `${x[0]} ${x[1]}`).slice(0, 3).join(", ") : ""}. Best for ${t.bestFor.toLowerCase()}.`,
    alternates: { canonical: `/ai-tools/${t.id}` }, openGraph: { url: `/ai-tools/${t.id}` } };
}

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = TOOLS.find((x) => x.id === id);
  const p = t ? PROFILES[t.id] : undefined;
  if (!t || !p) notFound();
  const flows = WORKFLOWS.filter((w) => w.steps.some((s) => s.tool === t.id));
  const live = await partnerIds();      // approved affiliate tools: first among the alternatives, labelled
  const alts = partnersFirst(TOOLS.filter((x) => x.category === t.category && x.id !== t.id), live);
  const partners = [...new Set(flows.flatMap((w) => w.steps.map((s) => s.tool)))].filter((x) => x !== t.id).map(toolById).filter((x) => x !== undefined).slice(0, 6);
  const from = startingPrice(p);
  const plans = p.pricing.plans;
  const free = plans.find(([, price]) => /^\$0$|^Free/i.test(price));
  const paid = plans.filter((x) => x !== free);
  const pick: [string, string][] = [
    ...(free ? [[free[0], `Good for trying ${t.name} and light use. ${free[2]}`] as [string, string]] : []),
    ...(paid[0] ? [[paid[0][0], `Good for regular personal use. ${paid[0][2]}`] as [string, string]] : []),
    ...(paid[1] ? [[paid[1][0], `Good when you hit limits every week. ${paid[1][2]}`] as [string, string]] : []),
    ...paid.slice(2).filter(([n]) => /team|business|enterprise|seat/i.test(n)).slice(0, 1).map(([n, , w]) => [n, `Good for teams that need shared work and admin. ${w}`] as [string, string]),
  ];
  const howTo: [string, string][] = [
    ["Start with one job", `Pick one task ${t.name} is good at: ${p.uses[0][0].toLowerCase()}.`],
    [`Use ${p.features[0][0].toLowerCase()}`, p.features[0][1]],
    ["Give it your real material", "Your own files, words or footage give better results than a blank prompt."],
    [`Try ${p.features[1][0].toLowerCase()}`, p.features[1][1]],
    ["Put it in a workflow", flows[0] ? `Follow "${flows[0].title}" to use it with other tools step by step.` : `Combine it with the tools you already use for the step before and after.`],
    ["Check before you rely on it", "Review anything important it makes before you publish, send or pay for it."],
  ];
  const faq: [string, string][] = [
    [`Is ${t.name} free?`, free ? `Yes, there is a ${free[0]} plan. ${free[2]}` : `No free plan. Paid plans start at ${from}.`],
    [`How much does ${t.name} cost?`, plans.map(([n, price]) => `${n}: ${price}`).join(". ") + `. Checked ${PRICES_CHECKED} on the official page.`],
    [`What is ${t.name} best for?`, `${t.bestFor}. ${t.does}`],
    [`Where can I use ${t.name}?`, p.platforms.join(", ") + "."],
    ...(alts.length ? [[`What are the alternatives to ${t.name}?`, alts.slice(0, 4).map((a) => `${a.name} (${a.bestFor.toLowerCase()})`).join(", ") + "."] as [string, string]] : []),
  ];
  const ld = [{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: t.name, url: t.url, applicationCategory: t.category,
    operatingSystem: p.platforms.join(", "), description: p.tagline,
    offers: plans.filter(([, price]) => /\d/.test(price)).slice(0, 4).map(([name, price]) => ({ "@type": "Offer", name, price: (price.match(/[\d.]+/) || ["0"])[0], priceCurrency: price.includes("€") ? "EUR" : "USD" })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  const visit = <a className={`${styles.btn} ${styles.wide}`} href={toolLink(t, `ai-tools/${t.id}`)} target="_blank" rel="sponsored nofollow noopener">Visit website <ArrowUpRight size={16} aria-hidden="true" /></a>;

  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <div className="shell">
      <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/ai-tools">AI Tools</Link><span>/</span><span>{t.category}</span><span>/</span><span>{t.name}</span></nav>
      <div className={styles.layout}>
        <div>
          <section className={styles.panel}>
            <div className={styles.hero}>
              <ToolLogo tool={t} size="big" />
              <div>
                <h1>{t.name}</h1>
                <p className={styles.tagline}>{p.tagline}</p>
                <div className={styles.pills}>
                  {live.includes(t.id) && <Link href="/affiliate-disclosure" className={`${styles.pill} ${styles.gold}`}>Partner</Link>}
                  <span className={styles.pill}>{t.category}</span>
                  <span className={styles.pill}>{p.pricing.model}</span>
                  {flows.length > 0 && <span className={`${styles.pill} ${styles.blue}`}><Flow size={12} aria-hidden="true" />In {flows.length} workflow{flows.length > 1 ? "s" : ""}</span>}
                </div>
              </div>
            </div>
          </section>

          <section className={styles.panel}>
            <h2><ListChecks size={22} aria-hidden="true" />Key takeaways</h2>
            <div className={styles.takeaways}>
              <div className={styles.take}><small><Sparkles size={13} aria-hidden="true" />What it is</small><p>{t.does}</p></div>
              <div className={styles.take}><small><BadgeDollarSign size={13} aria-hidden="true" />Pricing</small><p>{p.pricing.model} · {plans.map((x) => x[1]).filter((x) => x !== "$0").slice(0, 3).join(" · ")}</p></div>
              <div className={styles.take}><small><Target size={13} aria-hidden="true" />Best for</small><ul>{p.features.slice(0, 3).map(([n]) => <li key={n}>{n}</li>)}</ul></div>
              <div className={styles.take}><small><Users size={13} aria-hidden="true" />Who it suits</small><ul>{p.users.map(([w]) => <li key={w}>{w}</li>)}</ul></div>
            </div>
          </section>

          <section className={styles.panel}>
            <h2>What is {t.name}?</h2>
            <p>{t.does} It is at its best for {t.bestFor.toLowerCase()}, and people mostly use it to {p.uses.map((u) => u[0].toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
            <p>{p.features.map(([n, x]) => `${n}: ${x.charAt(0).toLowerCase()}${x.slice(1)}`).slice(0, 2).join(" ")}</p>
            <p>The main trade-off: {p.cons[0].charAt(0).toLowerCase() + p.cons[0].slice(1)}. {p.limits[0]}</p>
          </section>

          <section className={styles.panel}>
            <h2><Users size={22} aria-hidden="true" />Who is using {t.name}?</h2>
            <div className={styles.rows}>
              {p.users.map(([who, how]) => <div key={who} className={styles.row}><span className={styles.rowIcon}><Users size={20} aria-hidden="true" /></span><div><h3>{who}</h3><p>{how}</p></div></div>)}
              <div className={styles.row}><span className={styles.rowIcon}><Compass size={20} aria-hidden="true" /></span><div><h3>A less common use</h3><p>{p.tip}</p></div></div>
            </div>
          </section>

          <section className={styles.panel}>
            <h2><Blocks size={22} aria-hidden="true" />Key features</h2>
            <div className={styles.rows}>
              {p.features.map(([n, x]) => <div key={n} className={styles.row}><span className={styles.rowIcon}><CheckCircle2 size={20} aria-hidden="true" /></span><div><h3>{n}</h3><p>{x}</p></div></div>)}
            </div>
          </section>

          <section className={styles.panel} id="pricing">
            <h2><BadgeDollarSign size={22} aria-hidden="true" />Pricing plans</h2>
            <div className={styles.plans}>
              {plans.map(([n, price, what]) => <div key={n} className={styles.plan}><h3>{n}</h3><strong>{price}</strong><p>{what}</p></div>)}
            </div>
            <p className={styles.note} style={{ marginTop: 14 }}>Checked {PRICES_CHECKED} on <a href={p.pricing.source} target="_blank" rel="noopener">{t.name}&apos;s pricing page</a>. Prices change; the official page has the latest.</p>
            {pick.length > 1 && <>
              <h2 style={{ marginTop: 24 }}>Which {t.name} plan should you pick?</h2>
              <div className={styles.rows}>{pick.map(([n, why]) => <div key={n} className={styles.row}><span className={styles.rowIcon}><Target size={20} aria-hidden="true" /></span><div><h3>{n}</h3><p>{why}</p></div></div>)}</div>
            </>}
          </section>

          <section className={styles.panel}>
            <h2><Rocket size={22} aria-hidden="true" />{t.name} use cases</h2>
            <div className={styles.uses}>
              {p.uses.map(([title, how, out]) => <div key={title} className={styles.use}><h3>{title}</h3><p>{how}</p><span className={styles.outcome}>Outcome: {out}</span></div>)}
            </div>
          </section>

          {flows.length > 0 && <section className={styles.panel}>
            <h2><Flow size={22} aria-hidden="true" />Workflows with {t.name}</h2>
            <div className={styles.uses}>
              {flows.slice(0, 6).map((w) => <Link key={w.slug} className={styles.use} href={`/workflows/${w.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                <h3>{w.title}</h3>
                <ol className={styles.timeline}>{w.steps.slice(0, 3).map((s) => <li key={s.title} style={s.tool === t.id ? { color: "var(--gold)" } : undefined}>{s.title}</li>)}</ol>
                <span className={styles.outcome}>{w.minutes} min · {w.level}</span>
              </Link>)}
            </div>
          </section>}

          <section className={styles.panel}>
            <h2><Layers size={22} aria-hidden="true" />How {t.name} fits into your stack</h2>
            <div className={styles.rows}>
              <div className={styles.row}><span className={styles.rowIcon}><Layers size={20} aria-hidden="true" /></span><div><h3>Where it runs</h3><p>{p.platforms.join(", ")}.</p></div></div>
              {partners.length > 0 && <div className={styles.row}><span className={styles.rowIcon}><Flow size={20} aria-hidden="true" /></span><div><h3>Works well with</h3>
                <p>{partners.map((x, i) => <span key={x.id}>{i ? ", " : ""}<Link href={`/ai-tools/${x.id}`} style={{ color: "var(--gold)" }}>{x.name}</Link></span>)}, in our workflows.</p></div></div>}
            </div>
          </section>

          <section className={styles.panel}>
            <h2><ThumbsUp size={22} aria-hidden="true" />Pros and cons</h2>
            <div className={styles.twoCol}>
              <ul className={styles.pros}>{p.pros.map((x) => <li key={x}>{x}</li>)}</ul>
              <ul className={styles.cons}>{p.cons.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </section>

          <section className={styles.panel}>
            <h2><AlertTriangle size={22} aria-hidden="true" />Limitations and when to look elsewhere</h2>
            <ul className={styles.cons}>{p.limits.map((x) => <li key={x}>{x}</li>)}</ul>
            {alts.length > 0 && <p style={{ marginTop: 12 }}>Look at {alts.slice(0, 3).map((a, i) => <span key={a.id}>{i ? (i === Math.min(alts.length, 3) - 1 ? " or " : ", ") : ""}<Link href={`/ai-tools/${a.id}`} style={{ color: "var(--gold)" }}>{a.name}</Link></span>)} when you need {alts.slice(0, 3).map((a) => a.bestFor.toLowerCase()).join("; ")}.</p>}
          </section>

          <section className={styles.panel}>
            <h2><ListChecks size={22} aria-hidden="true" />How to use {t.name}</h2>
            <ol className={styles.steps}>{howTo.map(([h, x]) => <li key={h}><div><h3>{h}</h3><p>{x}</p></div></li>)}</ol>
          </section>

          <section className={`${styles.panel} ${styles.faq}`}>
            <h2><CircleHelp size={22} aria-hidden="true" />Frequently asked questions</h2>
            {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </section>
        </div>

        <aside className={styles.side}>
          <div className={styles.sideCard}>
            <div className={styles.priceRow}><span className={styles.pill}>{p.pricing.model}</span>{from && from !== "$0" && <span className={`${styles.pill} ${styles.gold}`}>from {from}</span>}</div>
            {visit}
            <SaveButton id={t.id} label />
            <CompareButton id={t.id} label />
            {flows[0] && <Link className={`${styles.ghost} ${styles.wide}`} href={`/workflows/${flows[0].slug}`}><Flow size={17} aria-hidden="true" />Use it in a workflow</Link>}
            <ShareButton title={`${t.name} on GOLIDE`} />
          </div>
          {alts.length > 0 && <div className={styles.sideCard}>
            <h3>Alternatives</h3>
            {alts.slice(0, 5).map((a) => <Link key={a.id} className={styles.alt} href={`/ai-tools/${a.id}`}><ToolLogo tool={a} /><span>{a.name}<small>{live.includes(a.id) ? "Partner · " : ""}{startingPrice(PROFILES[a.id]) === "$0" ? "Free" : `from ${startingPrice(PROFILES[a.id])}`}</small></span></Link>)}
            <Link className={styles.ghost} href={`/compare?t=${[t.id, ...alts.slice(0, 2).map((a) => a.id)].join(",")}`}>Compare {t.name} with these</Link>
          </div>}
        </aside>
      </div>
      <LeadCapture source={`ai-tools/${t.id}`} tool={t.id} />
    </div>
    <CompareTray />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Footer />
  </main>;
}
