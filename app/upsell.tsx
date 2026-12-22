import Link from "next/link";
import { Crown, Lock, UserPlus } from "lucide-react";
import { getAccess } from "./access";
import { loginPath } from "./golide-auth";
import styles from "./lead-capture.module.css";

// Replaces the email box (owner, 15 Dec: "they have to log in"). Guests get a free account; free accounts get Pro.
// Same props as the old LeadCapture so every page keeps working; `source` becomes the sign-in return path.
type Props = { source: string; tool?: string; offer?: string; title?: string; text?: string; next?: string; compact?: boolean };

export default async function Upsell({ source, next, title }: Props) {
  const { tier } = await getAccess();
  if (tier === "pro" || tier === "premium") return null;
  const back = next || `/${source.replace(/^\/+/, "")}`;
  if (tier === "guest") return <section className={styles.box} aria-label="Create a free account">
    <div className={styles.copy}><h2>{title || "Create your free GOLIDE account"}</h2>
      <p>Free: the 3D kit download, saved tools and every workflow step. Pro adds every prompt, the 12 printable workflow packs and the video pack.</p></div>
    <div className={styles.form}>
      <Link className={styles.cta} href={`${loginPath(back)}&new=1`}><UserPlus size={17} aria-hidden="true" /> Create free account</Link>
      <Link className={styles.ctaGhost} href="/pricing">See Free, Pro and Premium</Link>
    </div>
  </section>;
  return <section className={styles.box} aria-label="Upgrade to Pro">
    <div className={styles.copy}><h2>{title || "Unlock every prompt with Pro"}</h2>
      <p>Every workflow prompt, the 12 printable packs, the 3D video pack and new blocks as they ship. $7 a month, cancel any time.</p></div>
    <div className={styles.form}>
      <Link className={styles.cta} href="/checkout/pro"><Crown size={17} aria-hidden="true" /> Get Pro</Link>
      <Link className={styles.ctaGhost} href="/pricing">Compare plans</Link>
    </div>
  </section>;
}

export function Locked({ need = "pro", what }: { need?: "pro" | "premium"; what: string }) {
  return <div className={styles.locked}><Lock size={16} aria-hidden="true" /> <span>{what} is part of {need === "pro" ? "Pro" : "Premium"}.</span>
    <Link href={`/checkout/${need}`}>Unlock</Link></div>;
}
