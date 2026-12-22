import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import AccountControl from "./account-control";
import AdminBusinessLink from "./admin-business-link";
import AdminStudioLink from "./admin-studio-link";
import MobileNav from "./mobile-nav";
import ScrollState from "./scroll-state";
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
          <AdminStudioLink className="nav-studio-link"/>
          <AdminBusinessLink className="nav-studio-link"/>
          <AccountControl/>
        </span>
      </nav>
      {utility}
      <ThemeToggle className={headerStyles.icon}/>
      <a className={headerStyles.cta} href="https://golidee.com/pricing">Get Pro <ArrowUpRight size={15}/></a>
      <MobileNav/>
    </div>
    <ScrollState/>
  </header>;
}

export function Footer(_: { showPartners?: boolean } = {}) { return <footer><div className="shell footer-top"><div><Logo/><p>The right AI tool for the job, and a workflow to get it working today.</p></div><nav className="footer-links" aria-label="Footer"><div><strong>Explore</strong><a href="https://golidee.com/ai-tools">AI Tools</a><a href="https://golidee.com/workflows">Workflows</a><a href="https://golidee.com/compare">Compare</a><a href="https://golidee.com/guides">Guides</a><a href="https://golidee.com/free">Free 3D</a></div><div><strong>Plans and services</strong><a href="https://golidee.com/pricing">Pricing</a><a href="https://golidee.com/services">Services</a><a href="https://golidee.com/digital-products">Digital products</a><a href="https://golidee.com/list-your-tool">List your tool</a><AdminStudioLink adminOnly/></div><div><strong>Company</strong><a href="https://golidee.com/about">About</a><a href="https://golidee.com/founder">Founder</a><a href="https://golidee.com/studio-work">Studio work</a><a href="mailto:hello@golidee.com">Email us</a></div><div><strong>Legal</strong><a href="https://golidee.com/privacy">Privacy</a><a href="https://golidee.com/terms">Terms</a><a href="https://golidee.com/affiliate-disclosure">Affiliate disclosure</a></div></nav></div><div className="shell footer-bottom"><span>© 2026 GOLIDE</span><span className="listed-on" style={{display:"inline-flex",gap:10,alignItems:"center"}}><a href="https://sitepatent.com/?utm_source=golidee.com&utm_medium=badge" target="_blank" rel="nofollow noopener noreferrer"><img src="https://sitepatent.com/api/badge?style=classic" alt="As seen on SitePatent" height={36} loading="lazy"/></a><a href="https://peerpush.com/p/golide" target="_blank" rel="noopener"><img src="https://peerpush.com/p/golide/badge.png" alt="GOLIDE on PeerPush" style={{height:36,width:"auto"}} loading="lazy"/></a><a href="https://www.saashub.com/golide?utm_source=badge&utm_campaign=badge&utm_content=golide&badge_variant=color&badge_kind=approved" target="_blank" rel="noopener noreferrer"><img src="https://cdn-b.saashub.com/img/badges/approved-color.png?v=1" alt="GOLIDE badge" style={{height:36,width:"auto"}} loading="lazy"/></a><a href="https://turbo0.com/item/golide" target="_blank" rel="noopener noreferrer"><img src="https://img.turbo0.com/badge-listed-light.svg" alt="Listed on Turbo0" style={{height:36,width:"auto"}} loading="lazy"/></a></span></div></footer>; }
