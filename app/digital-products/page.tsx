import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import { listPublishedProducts } from "../ventures/market-systems/market-data";
import ProductView from "./product-view";
import styles from "./products.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Books and Digital Products | GOLIDE" },
  description: "GOLIDE books and digital products: a job search system with its toolkit, a guided journal for Mom, and large print brain games for seniors. On Whop and Amazon.",
  alternates: { canonical: "/digital-products" },
};

export default async function DigitalProducts() {
  const products = (await listPublishedProducts()).sort((a, b) => Number(Boolean(b.whopUrl)) - Number(Boolean(a.whopUrl)) || b.createdAt - a.createdAt);
  return <main className={`neo-site ${styles.page}`}>
    <Header />
    <header className={`shell ${styles.head}`}><h1>Books and digital products</h1><p>Made by GOLIDE. Sold on Whop and Amazon.</p></header>
    <div className="shell">{products.map((p) => <ProductView key={p.id} product={p} />)}</div>
    <Footer />
  </main>;
}
