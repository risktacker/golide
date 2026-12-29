import type { ReactNode } from "react";
import { getGolideUser, loginPath } from "./golide-auth";
import g from "./gate.module.css";

// Everything is visible, opening it takes a free account (owner 2026-12-29: "they are visible but accessing them u open a free account").
// The start of the page is open, the rest shows under a fade with one box to sign in. The words stay in the page for everyone, Google too, and
// memberOnly() tells Google that they need an account: that is what keeps a page behind an account in its results.
// Never behind it: what sells or builds trust (front page, lists, pricing, services, films, GoClip, legal pages) and the links to a tool's own site.
export const memberOnly = { isAccessibleForFree: false, hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".golide-member" } };

export function GatePanel({ back, title }: { back: string; title: string }) {
  const to = encodeURIComponent(back);
  return <aside className={g.panel} aria-label="Open a free account">
    <h2>{title}</h2>
    <p>It is free and takes a few seconds. No card.</p>
    <div className={g.acts}>
      <a className={g.google} href={`/api/auth/oauth/google?returnTo=${to}`}><img src="/brand/google-g.svg" alt="" width={19} height={19} />Continue with Google</a>
      <a className={g.email} href={`${loginPath(back)}&new=1`}>Use your email</a>
    </div>
    <p className={g.in}>Already have an account? <a href={`${loginPath(back)}&signin=1`}>Sign in</a></p>
  </aside>;
}
export function Shut({ back, title, children, room = 340 }: { back: string; title: string; children: ReactNode; room?: number }) {
  return <div className={g.box}><div className={`golide-member ${g.shut}`} style={{ maxHeight: room }} inert>{children}</div><GatePanel back={back} title={title} /></div>;
}
export default async function Gate(props: { back: string; title: string; children: ReactNode; room?: number }) {
  return (await getGolideUser()) ? <>{props.children}</> : <Shut {...props} />;
}
