import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getGolideUser, safeRelativePath } from "../golide-auth";
import LoginClient from "./login-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in  -  GOLIDE",
  description: "Sign in to GOLIDE to get the free 3D kit, saved tools and your packs.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ returnTo?: string | string[]; new?: string; signin?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawReturn = Array.isArray(params.returnTo) ? params.returnTo[0] : params.returnTo;
  const asked = safeRelativePath(rawReturn || "/");
  // who signs in from GoClip's sales page wants GoClip, not the sales page again (owner 2026-12-29)
  const returnTo = /^\/goclip\/?([?#]|$)/.test(asked) ? "/goclip/app" : asked;
  const user = await getGolideUser();
  return <LoginClient returnTo={returnTo} alreadySignedIn={Boolean(user)} startNew={params.new === "1"} pressedSignIn={params.signin === "1"} known={(await cookies()).has("golide-known")}/>;
}
