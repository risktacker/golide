import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../../shared";
import { getPublishedProduct } from "../market-data";
import styles from "../storefront.module.css";
import { MARKETPLACE_ORIGIN, bookUpsell, marketplaceProductUrl, primaryPurchase } from "../market-links";

type Props = { params: Promise<{ slug: string }> };

// Google only shows a price in results when the Offer has a numeric price and a currency.
// priceText is free text from /manage (e.g. "$19.99"); only plain USD amounts are mapped.
function offerPrice(priceText: string | null | undefined): { price: string; priceCurrency: string } | Record<string, never> {
  const match = priceText?.trim().match(/^(?:USD\s*)?\$\s*(\d+(?:\.\d{1,2})?)$/i);
  return match ? { price: match[1], priceCurrency: "USD" } : {};
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) return { title: "Product  -  G$LIDE Market" };
  // Every product carries its own tags (owner 2026-12-01): its keywords from Manage become the page's keywords.
  const keywords = product.keywords.split(",").map((k) => k.trim()).filter(Boolean);
  return {
    // Name plus what it is (format, shelf), e.g. "Job Search Conversion System: Toolkit for Career".
    title: [product.name, [product.format, product.shelf && `for ${product.shelf}`].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    description: product.summary,
    ...(keywords.length ? { keywords } : {}),
    alternates: { canonical: marketplaceProductUrl(product.slug) },
    openGraph: { type: "website", url: marketplaceProductUrl(product.slug), title: product.name, description: product.summary, ...(product.imageUrl ? { images: [product.imageUrl] } : {}) },
    twitter: { card: "summary_large_image", title: product.name, description: product.summary, ...(product.imageUrl ? { images: [product.imageUrl] } : {}) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) notFound();

  const purchase = primaryPurchase(product);
  const book = bookUpsell(product);
  const productData = {
    "@context": "https://schema.org",
    // Books are marked as books too, so Google can show them as one.
    "@type": /book/i.test(`${product.format} ${product.shelf}`) || product.amazonUrl ? ["Product", "Book"] : "Product",
    name: product.name,
    description: product.summary,
    url: marketplaceProductUrl(product.slug),
    ...(product.imageUrl ? { image: product.imageUrl.startsWith("http") ? product.imageUrl : `${MARKETPLACE_ORIGIN}${product.imageUrl}` } : {}),
    brand: { "@type": "Brand", name: "GOLIDE" },
    category: product.shelf,
    ...(product.keywords ? { keywords: product.keywords } : {}),
    ...(product.amazonUrl ? { sameAs: product.amazonUrl } : {}),
    ...(purchase ? { offers: { "@type": "Offer", url: purchase.href, availability: "https://schema.org/InStock", ...offerPrice(product.priceText) } } : {}),
  };

  return <main className={styles.detailPage}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productData).replace(/</g, "\\u003c") }} />
    <Header/>
    <div className={styles.detailShell}>
      <a className={styles.detailBack} href={`${MARKETPLACE_ORIGIN}/`}><ArrowLeft size={15}/> Back to marketplace</a>
      <div className={styles.detailGrid}>
        <div className={styles.detailVisual}>
          {product.imageUrl ? <img src={product.imageUrl} alt={`${product.name} product preview`}/> : <span className={styles.generatedCover}><small>{product.format}</small><strong>{product.name}</strong><em>GOLIDE</em></span>}
        </div>
        <article className={styles.detailCopy}>
          <p className={styles.eyebrow}>{product.shelf} / {product.format}</p>
          <h1>{product.name}</h1>
          <p className={styles.detailLead}>{product.summary}</p>
          {product.transformation && <div className={styles.detailTransformation}><strong>What changes</strong><br/>{product.transformation}</div>}
          <div className={styles.detailActions}>
            {product.priceText && <strong>{product.priceText}</strong>}
            {purchase ? <a className={styles.detailPrimary} href={purchase.href} target="_blank" rel="noreferrer">{product.whopUrl ? "Get the system" : purchase.label} <ArrowUpRight size={17}/></a> : <span>Checkout opening soon</span>}
          </div>
          {book && <aside className={styles.toolkitUpsell}>
            <div><small>PAPERBACK &amp; KINDLE</small><h2>Just want the book?</h2><p>The book on its own, in paperback or Kindle, sold and shipped by Amazon. The interactive toolkit comes only with the full system above.</p></div>
            <a href={book.href} target="_blank" rel="noreferrer">{book.label}{book.price ? ` · ${book.price}` : ""} <ArrowUpRight size={16}/></a>
          </aside>}
        </article>
      </div>
    </div>
    <Footer/>
  </main>;
}
