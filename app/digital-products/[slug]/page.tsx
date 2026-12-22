import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../shared";
import { getPublishedProduct } from "../../ventures/market-systems/market-data";
import { marketplaceProductUrl, primaryPurchase } from "../../ventures/market-systems/market-links";
import ProductView from "../product-view";
import styles from "../products.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

// Google shows a price only when the Offer has a number and a currency.
function offerPrice(priceText: string | null | undefined) {
  const m = priceText?.trim().match(/^(?:USD\s*)?\$\s*(\d+(?:\.\d{1,2})?)$/i);
  return m ? { price: m[1], priceCurrency: "USD" } : {};
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getPublishedProduct((await params).slug);
  if (!product) return { title: "Product | GOLIDE" };
  const url = marketplaceProductUrl(product.slug);
  return {
    title: { absolute: `${product.name} | GOLIDE` }, description: product.summary, alternates: { canonical: url },
    openGraph: { type: "website", url, title: product.name, description: product.summary, ...(product.imageUrl ? { images: [product.imageUrl] } : {}) },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getPublishedProduct((await params).slug);
  if (!product) notFound();
  const purchase = primaryPurchase(product);
  const data = {
    "@context": "https://schema.org", "@type": product.amazonUrl ? ["Product", "Book"] : "Product", name: product.name,
    description: product.summary, url: marketplaceProductUrl(product.slug), brand: { "@type": "Brand", name: "GOLIDE" }, category: product.shelf,
    ...(product.imageUrl ? { image: new URL(product.imageUrl, "https://golidee.com").href } : {}),
    ...(product.amazonUrl ? { sameAs: product.amazonUrl } : {}),
    ...(purchase ? { offers: { "@type": "Offer", url: purchase.href, availability: "https://schema.org/InStock", ...offerPrice(product.priceText) } } : {}),
  };
  return <main className={`neo-site ${styles.page}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
    <Header />
    <div className="shell"><a className={styles.back} href="/digital-products">All books and digital products</a><ProductView product={product} full /></div>
    <Footer />
  </main>;
}
