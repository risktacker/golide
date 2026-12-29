import { THEME_BOOT } from "./theme";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { EntrySplash } from "./golide-loader";
import PageTracker from "./page-tracker";
import ContactPanel from "./contact-panel";
import CookieChoice from "./cookie-choice";
import LibrarySync from "./library-sync";
import GoogleOneTap from "./google-one-tap";

export const metadata: Metadata = {
  metadataBase: new URL("https://golidee.com"),
  title: { default: "GOLIDE: Find the Right AI Tool for the Job | Lusaka, Zambia", template: "%s | GOLIDE" },
  description: "GOLIDE helps you pick the right AI tool for a job and get it working: 40 AI tools with real prices, step-by-step workflows, Pro prompts and done-for-you setup. Based in Lusaka, Zambia.",
  applicationName: "GOLIDE",
  other: { "impact-site-verification": "837fc820-79f1-486c-897e-ac230358f6a4" },
  creator: "Esiah Kapinga",
  authors: [{ name: "Esiah Kapinga", url: "https://golidee.com/founder" }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: { type: "website", siteName: "GOLIDE", title: "GOLIDE: Find the Right AI Tool for the Job", description: "40 AI tools with real prices, step-by-step workflows, prompts and done-for-you setup.", images: [{ url: "/share.webp", width: 1200, height: 630, alt: "GOLIDE digital products, software and technology" }] },
  twitter: { card: "summary_large_image", title: "GOLIDE: Find the Right AI Tool for the Job", description: "40 AI tools with real prices, step-by-step workflows, prompts and done-for-you setup.", images: ["/share.webp"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT + "if(!sessionStorage.getItem('golide-splash')&&!/^https:\\/\\/([a-z]+\\.)?golidee\\.com/.test(document.referrer)&&!/^\\/(auth|login)/.test(location.pathname)){document.documentElement.dataset.splash='1'}}catch(e){}" }} />
        <link rel="icon" href="/favicon.ico?v=20261006" sizes="any" />
        <link rel="icon" href="/brand/favicon.png?v=20261006" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20261006" />
      </head>
      <body className="antialiased">
        <EntrySplash/>
        <PageTracker/>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": "https://golidee.com/#organization", name: "GOLIDE", url: "https://golidee.com", logo: "https://golidee.com/brand/favicon.png", description: "GOLIDE (golidee.com) helps creators, freelancers and small businesses pick the right AI tool for a job and get it working: an AI tool directory with real prices, workflows, Pro prompts and done-for-you setup. Based in Lusaka, Zambia.", email: "hello@golidee.com", telephone: "+260770688389", sameAs: ["https://www.youtube.com/@esiah.1", "https://www.linkedin.com/in/esiah-kapinga", "https://turbo0.com", "https://sitepatent.com"], address: { "@type": "PostalAddress", addressLocality: "Lusaka", addressCountry: "ZM" }, areaServed: "Worldwide", founder: { "@id": "https://golidee.com/founder#person" } },
            { "@type": "Person", "@id": "https://golidee.com/founder#person", name: "Esiah Kapinga", givenName: "Esiah", familyName: "Kapinga", url: "https://golidee.com/founder", image: "https://golidee.com/founder/profile-suit-standing.webp", jobTitle: "Founder of GOLIDE", description: "Zambian microbiologist, software developer and founder of GOLIDE.", nationality: { "@type": "Country", name: "Zambia" }, homeLocation: { "@type": "Place", name: "Lusaka, Zambia" }, alumniOf: { "@type": "CollegeOrUniversity", name: "Marwadi University" }, hasCredential: { "@type": "EducationalOccupationalCredential", name: "BSc Microbiology, First Class with Distinction" }, worksFor: { "@id": "https://golidee.com/#organization" }, knowsAbout: ["Microbiology", "Bioinformatics", "Phylogenetics", "Public health data analytics", "DHIS2", "Software development", "AI data analytics", "Quality assurance"], sameAs: ["https://www.linkedin.com/in/esiah-kapinga", "https://github.com/esiiah", "https://www.youtube.com/@esiah.1", "https://www.instagram.com/esiah_kapinga", "https://esiiah.github.io/portfolio-site/"] },
            { "@type": "WebSite", "@id": "https://golidee.com/#website", url: "https://golidee.com", name: "GOLIDE", alternateName: ["golidee", "golidee.com", "GOLIDE Lusaka"], description: "Find the right AI tool for the job, with real prices, workflows and setup.", publisher: { "@id": "https://golidee.com/#organization" }, inLanguage: "en", potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: "https://golidee.com/ai-tools?q={search_term_string}" }, "query-input": "required name=search_term_string" } }
          ]
        }).replace(/</g, "\\u003c") }} />
        {children}
        <ContactPanel/>
        <CookieChoice/>
        <GoogleOneTap/>
        <LibrarySync/>
      </body>
    </html>
  );
}
