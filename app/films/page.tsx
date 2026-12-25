import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Footer, Header } from "../shared";
import b from "../biz.module.css";
import { FILMS } from "./films";
import FilmGrid from "./film-grid";

const TITLE = "Product Demo Videos: 20-Second Films for Apps and SaaS";
const DESCRIPTION = "Short product demo videos for apps, SaaS and websites, made by GOLIDE. Each one shows a real product in 20 seconds. Watch them and ask for yours, the first one is free.";
export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, alternates: { canonical: "/films" },
  openGraph: { url: "/films", title: `${TITLE} | GOLIDE`, description: DESCRIPTION, images: ["/films/filix.jpg"] },
};

export default function FilmsPage() {
  return <main className={`neo-site ${b.page}`}><Header />
    <header className={`shell ${b.head}`}>
      <h1>Your product, shown in 20 seconds</h1>
      <p>We find the one thing your product does best and build the film around it, in your colours, with your own screens. The first one is free.</p>
      <div className={b.row}><a className={b.btn} href="mailto:studio@golidee.com?subject=A%20film%20for%20my%20product"><Mail size={17} aria-hidden="true" /> Ask for yours</a></div>
    </header>
    <section className={`shell ${b.last}`}>
      <FilmGrid films={FILMS} />
      <p className={`${b.fine} ${b.text}`}>We made these on our own to show what we do. GOLIDE is not affiliated with these companies. Is one of them yours? Write to <a href="mailto:studio@golidee.com">studio@golidee.com</a> to have it changed or taken down.</p>
    </section>
    <Footer /></main>;
}
