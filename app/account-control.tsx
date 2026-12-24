"use client";

import { useEffect, useState } from "react";

type AccountUser = { displayName: string; email: string; isAdmin: boolean };

export default function AccountControl() {
  const [user, setUser] = useState<AccountUser | null | undefined>(undefined);
  const [returnTo, setReturnTo] = useState("/");

  useEffect(() => {
    setReturnTo(`${window.location.pathname}${window.location.search}${window.location.hash}` || "/");
    let active = true;
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { if (!active) return; setUser(payload?.user ?? null); if (payload?.user) document.cookie = "golide-known=1;path=/;max-age=63072000;SameSite=Lax"; })
      .catch(() => { if (active) setUser(null); });
    return () => { active = false; };
  }, []);

  if (user === undefined) return <span className="account-pending">Account</span>;
  if (!user) return <a href={`/login?signin=1&returnTo=${encodeURIComponent(returnTo)}`}>Sign in</a>;

  const firstName = user.displayName.split(/\s+/)[0] || user.email;
  return <div className="account-control">
    <a className="account-identity" href="/account" title={user.displayName || user.email}>{user.isAdmin ? "Admin" : "Account"} · {firstName}</a>
    <form action="/auth/signout" method="post">
      <input type="hidden" name="returnTo" value={returnTo}/>
      <button className="auth-nav-button" type="submit">Sign out</button>
    </form>
  </div>;
}
