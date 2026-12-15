import { TESTIMONIALS } from "./testimonials";

export default function TestimonialsBlock() {
  if (!TESTIMONIALS.length) return null;
  return <section style={{ marginTop: 48 }} aria-labelledby="t-title">
    <h2 id="t-title">What clients say</h2>
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
      {TESTIMONIALS.map((t) => <figure key={t.name} style={{ margin: 0, padding: 18, borderRadius: 14, border: "1px solid color-mix(in srgb, currentColor 12%, transparent)" }}>
        <blockquote style={{ margin: 0 }}>“{t.quote}”</blockquote>
        <figcaption style={{ marginTop: 10, opacity: .75 }}>{t.link ? <a href={t.link}>{t.name}</a> : t.name}, {t.role}</figcaption>
      </figure>)}
    </div>
  </section>;
}
