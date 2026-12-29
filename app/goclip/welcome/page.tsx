import type { Metadata } from "next";
import { Footer, Header } from "../../shared";
import { requireGolideUser } from "../../golide-auth";
import { offerById } from "../../offers";
import { FreeWelcome } from "../../checkout/thanks/welcome";
import { Tell } from "../../cookie-choice";
import b from "../../biz.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Welcome to GoClip", robots: { index: false, follow: false } };

// GoClip sends a free user here once, on the first visit (golide-content-engine worker/goclip-saas.js, `welcomed`).
export default async function FirstVisit() {
  const user = await requireGolideUser("/goclip/app");
  return <main className={`neo-site ${b.page}`}><Header /><Tell what="signup" item="goclip-free" once={user.id} /><FreeWelcome name={user.displayName} starter={offerById("goclip-starter")!} /><Footer /></main>;
}
