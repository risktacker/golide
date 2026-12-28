import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Footer, Header } from "../shared";
import b from "../biz.module.css";
import { FILMS, VIDEOS } from "./films";
import FilmGrid from "./film-grid";

const TITLE = "Product Demo Videos for Apps and SaaS, From $29";
const DESCRIPTION = "Short product demo videos for apps, SaaS and websites, made by GOLIDE. Watch our 20-second samples. A Short is $29, a full video $49.";
export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, alternates: { canonical: "/films" },
  openGraph: { url: "/films", title: `${TITLE} | GOLIDE`, description: DESCRIPTION, images: ["/films/filix.jpg"] },
};

export default function FilmsPage() {
  return <main className={`neo-site ${b.page}`}><Header />
    <header className={`shell ${b.head}`}>
      <h1>Videos that make people get your product</h1>
      <p>These are 20-second samples, with sound and no voice. Yours comes with an AI voice, in your colours, on your own screens. {VIDEOS.map((v) => `${v.name}, ${v.length.toLowerCase()}: $${v.priceUsd}.`).join(" ")}</p>
      <div className={b.row}><a className={b.btn} href="mailto:studio@golidee.com?subject=A%20video%20for%20my%20product"><Mail size={17} aria-hidden="true" /> Ask for yours</a></div>
    </header>
    <section className={`shell ${b.last}`}>
      <FilmGrid films={FILMS} />
      <p className={`${b.fine} ${b.text}`}>We made these on our own to show what we do. GOLIDE is not affiliated with these companies. Is one of them yours? Write to <a href="mailto:studio@golidee.com">studio@golidee.com</a> to have it changed or taken down.</p>
    </section>
    <Footer /></main>;
}
