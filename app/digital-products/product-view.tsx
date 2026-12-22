import { ArrowUpRight } from "lucide-react";
import type { MarketProduct } from "../ventures/market-systems/market-data";
import { bookUpsell, marketplaceProductPath, primaryPurchase } from "../ventures/market-systems/market-links";
import styles from "./products.module.css";

/** One product: its cover and the same Whop and Amazon buttons the marketplace had (owner: "no changes"). */
export default function ProductView({ product, full = false }: { product: MarketProduct; full?: boolean }) {
  const purchase = primaryPurchase(product);
  const book = bookUpsell(product);
  const page = marketplaceProductPath(product.slug);
  const cover = product.imageUrl ? <img className={styles.cover} src={product.imageUrl} alt={`${product.name}, cover`} /> : null;
  return <article className={styles.item}>
    {full ? <div className={styles.stage}>{cover}</div> : <a className={styles.stage} href={page} aria-label={product.name}>{cover}</a>}
    <div className={styles.copy}>
      <p className={styles.kind}>{product.format}</p>
      {full ? <h1>{product.name}</h1> : <h2><a href={page}>{product.name}</a></h2>}
      <p>{product.summary}</p>
      {full && product.transformation && <p>{product.transformation}</p>}
      <div className={styles.buy}>
        {product.priceText && <strong className={styles.price}>{product.priceText}</strong>}
        {purchase && <a className={styles.primary} href={purchase.href} target="_blank" rel="noreferrer">{product.whopUrl ? "Get the system" : purchase.label} <ArrowUpRight size={17} aria-hidden="true" /></a>}
        {book && <a className={styles.second} href={book.href} target="_blank" rel="noreferrer">{book.label}{book.price ? ` · ${book.price}` : ""} <ArrowUpRight size={16} aria-hidden="true" /></a>}
      </div>
    </div>
  </article>;
}
