import type { ReactNode } from "react";
import AccountControl from "./account-control";
import StudioNavLink from "./studio-nav-link";
import AdminBusinessLink from "./admin-business-link";
import MobileNav from "./mobile-nav";
import ScrollState from "./scroll-state";
import CardGlow from "./card-glow";
import { newTab } from "./new-tab";
import StartFree from "./start-free";
import ThemeToggle from "./theme-toggle";
import { BrandLockup } from "./brand-mark";
import headerStyles from "./site-header.module.css";

export function Logo() {
  return <a className="logo brand-logo" href="https://golidee.com/" aria-label="GOLIDE home">
    <BrandLockup/>
  </a>;
}

export function Header({ utility }: { utility?: ReactNode } = {}) {
  return <header className={headerStyles.bar}>
    <div className={headerStyles.inner}>
      <a className={headerStyles.brand} href="https://golidee.com/" aria-label="GOLIDE home"><BrandLockup/></a>
      <nav className={headerStyles.links} aria-label="Primary navigation">
        <a href="https://golidee.com/ai-tools">AI Tools</a><a href="https://golidee.com/workflows">Workflows</a><a href="https://golidee.com/guides">Guides</a>
        <a href="https://golidee.com/free">Free 3D</a>
        <a href="https://golidee.com/pricing">Pricing</a>
        <a href="https://golidee.com/services">Services</a>
        <span className={headerStyles.system}>
          <StudioNavLink className="nav-studio-link"/>
          <AdminBusinessLink className="nav-studio-link"/>
          <AccountControl/>
        </span>
      </nav>
      {utility}
      <ThemeToggle className={headerStyles.icon}/>
      <StartFree className={headerStyles.cta} gold={headerStyles.gold}/>
      <MobileNav/>
    </div>
    <ScrollState/><CardGlow/>
  </header>;
}

// The directories' own badge pictures (owner 2026-12-24): credibility, and what those sites check for. The front page shows the
// same places in our own drawing (listed-on.tsx).
const BADGES = [
  { href: "https://sitepatent.com/?utm_source=golidee.com&utm_medium=badge", rel: "nofollow noopener noreferrer", src: "https://sitepatent.com/api/badge?style=classic", alt: "As seen on SitePatent" },
  { href: "https://peerpush.com/p/golide", rel: "noopener", src: "https://peerpush.com/p/golide/badge.png", alt: "GOLIDE on PeerPush" },
  { href: "https://www.saashub.com/golide?utm_source=badge&utm_campaign=badge&utm_content=golide&badge_variant=color&badge_kind=approved", rel: "noopener noreferrer", src: "https://cdn-b.saashub.com/img/badges/approved-color.png?v=1", alt: "GOLIDE badge" },
  { href: "https://turbo0.com/item/golide", rel: "noopener noreferrer", src: "https://img.turbo0.com/badge-listed-light.svg", alt: "Listed on Turbo0" },
];

export function Footer(_: { showPartners?: boolean } = {}) { return <footer><div className="shell footer-top"><div><Logo/><p>The right AI tool for the job, and a workflow to get it working today.</p></div><nav className="footer-links" aria-label="Footer"><div><strong>Explore</strong><a href="https://golidee.com/ai-tools">AI Tools</a><a href="https://golidee.com/workflows">Workflows</a><a href="https://golidee.com/compare">Compare</a><a href="https://golidee.com/guides">Guides</a><a href="https://golidee.com/free">Free 3D</a></div><div><strong>Plans and services</strong><a href="https://golidee.com/pricing">Pricing</a><a href="https://golidee.com/services">Services</a><a href="https://golidee.com/films">Product films</a><a href="https://golidee.com/digital-products">Digital products</a><a href="https://golidee.com/list-your-tool">List your tool</a></div><div><strong>Company</strong><a href="https://golidee.com/about">About</a><a href="https://golidee.com/founder">Founder</a><a href="https://golidee.com/studio-work" {...newTab("/studio-work")}>Studio work</a><a href="mailto:hello@golidee.com">Email us</a></div><div><strong>Legal</strong><a href="https://golidee.com/privacy">Privacy</a><a href="https://golidee.com/privacy#cookies">Cookies</a><a href="https://golidee.com/terms">Terms</a><a href="https://golidee.com/affiliate-disclosure">How we earn</a></div></nav></div><div className="shell footer-badges" aria-label="Listed on">{BADGES.map((x) => <a key={x.href} href={x.href} target="_blank" rel={x.rel}><img src={x.src} alt={x.alt} height={34} loading="lazy"/></a>)}</div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} GOLIDE</span></div></footer>; }
