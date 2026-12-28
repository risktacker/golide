"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "./login.module.css";
import GolideLoader from "../golide-loader";
import { BrandLockup } from "../brand-mark";

type Props = { returnTo: string; alreadySignedIn: boolean; startNew?: boolean; known?: boolean; pressedSignIn?: boolean };
type Mode = "signin" | "signup" | "forgot";

// "Welcome back" is only for a browser that has signed in before (cookie golide-known, owner 2026-12-24: "welcome back to new
// users? No"). A new visitor who was on the way to something starts with creating the account; one who pressed Sign in signs in.
export function remember() { document.cookie = "golide-known=1;path=/;max-age=63072000;SameSite=Lax"; }

// Where they are going, in words: the page says what the account is for
function goal(returnTo: string) {
  if (returnTo.startsWith("/goclip")) return { name: "GoClip", up: "One free account opens GoClip.", in: "Sign in to open GoClip.", go: "Open GoClip" };
  if (returnTo.startsWith("/account?download=")) return { name: "", up: "The 3D blocks are free. Your download starts straight away.", in: "Your download starts straight away.", go: "Get the download" };
  if (returnTo.startsWith("/checkout")) return { name: "", up: "What you buy is kept on your account.", in: "What you buy is kept on your account.", go: "Back to checkout" };
  return { name: "", up: "Free. Get the 3D kit, saved tools and every workflow step.", in: "Open your kit, saved tools and packs.", go: "Continue" };
}

export default function LoginClient({ returnTo, alreadySignedIn, startNew = false, known = false, pressedSignIn = false }: Props) {
  const to = goal(returnTo), sent = returnTo !== "/" && returnTo !== "/account";
  const [mode, setMode] = useState<Mode>(startNew || (!known && sent && !pressedSignIn) ? "signup" : "signin");
  const [message, setMessage] = useState("");
  const [mailed, setMailed] = useState("");      // an email is on its way to this address: only that shows, the form is gone (owner 2026-12-29)
  const [loading, setLoading] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => { if (alreadySignedIn) remember(); }, [alreadySignedIn]);
  function switchMode(next: Mode) { setMode(next); setMessage(""); setMailed(""); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true); setMessage("");
    try {
      if (mode === "forgot") {
        const response = await fetch("/api/auth/password-reset", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: form.get("email") }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not send the reset email.");
        setMessage(data.message || "If an account exists for that email, a reset link is on its way.");
        setMailed(String(form.get("email")));
        return;
      }
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, name: form.get("name"), email: form.get("email"), password: form.get("password"), returnTo }),
      });
      const data = await response.json();
      if (data.exists) { switchMode("signin"); setMessage(data.error); return; }
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      if (data.confirmationRequired) { setMessage(data.message || "Check your email to confirm your account."); setMailed(String(form.get("email"))); return; }
      remember(); setLeaving(true);
      window.location.replace(data.returnTo || returnTo || "/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally { setLoading(false); }
  }

  const heading = alreadySignedIn ? "You are signed in" : mode === "forgot" ? "Reset your password" : mode === "signup" ? "Create your account" : known ? "Welcome back" : `Sign in to ${to.name || "GOLIDE"}`;
  const googleUrl = `/api/auth/oauth/google?returnTo=${encodeURIComponent(returnTo)}`;
  const submitLabel = loading ? "Working…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link";

  if (mailed) return <main className={styles.page}><section className={styles.card}>
    <a className={styles.brand} href="https://golidee.com/" aria-label="GOLIDE home"><BrandLockup/></a>
    <h1>Check your email</h1>
    <p className={styles.lead} role="status">{mode === "signup" && <>We sent it to <strong>{mailed}</strong>. </>}{message}</p>
    <button className={styles.switch} type="button" onClick={() => switchMode(mode === "signup" ? "signup" : "signin")}>{mode === "signup" ? "Use another email" : "Back to sign in"}</button>
  </section></main>;

  return <main className={styles.page}>
    {(leaving || (loading && mode !== "forgot")) && <GolideLoader label={mode === "signup" ? "Creating your account" : "Signing you in"}/>}
    <section className={styles.card}>
      <a className={styles.brand} href="https://golidee.com/" aria-label="GOLIDE home"><BrandLockup/></a>
      <h1>{heading}</h1>
      {!alreadySignedIn && <p className={styles.lead}>{mode === "forgot" ? "Enter your GOLIDE email and we send you a link to set a new one." : mode === "signup" ? to.up : to.in}</p>}

      {message && <p className={styles.message} role="status" style={{ margin: "0 0 18px" }}>{message}</p>}
      {alreadySignedIn ? <a className={styles.continueButton} href={returnTo} style={{ marginTop: 22 }}>{to.go}</a> : <>
        {mode !== "forgot" && <>
          <a className={styles.googleButton} href={googleUrl} onClick={() => setLeaving(true)}><img className={styles.googleLogo} src="/brand/google-g.svg" alt="" aria-hidden="true"/> Continue with Google</a>
          <div className={styles.divider}><span/>or<span/></div>
        </>}
        <form onSubmit={submit} key={mode}>
          {mode === "signup" && <label>First name<input name="name" type="text" autoComplete="given-name" placeholder="Enter your first name" aria-label="First name" maxLength={40} required/></label>}
          <label>Email<input name="email" type="email" autoComplete="email" inputMode="email" placeholder="Enter your email" aria-label="Email address" required/></label>
          {mode !== "forgot" && <label>Password<input name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder={mode === "signin" ? "Enter your password" : "Create a password (6+ characters)"} aria-label="Password" minLength={6} required/></label>}
          <button className={styles.submit} type="submit" disabled={loading}>{submitLabel}</button>
        </form>
        {mode === "signin" && <button className={styles.switch} type="button" onClick={() => switchMode("forgot")}>Forgot your password?</button>}
        {mode === "forgot"
          ? <button className={styles.switch} type="button" onClick={() => switchMode("signin")}>Back to sign in</button>
          : <button className={styles.switch} type="button" onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "New to GOLIDE? Create an account" : "Already have an account? Sign in"}</button>}
      </>}
      {!alreadySignedIn && mode === "signup" && <p className={styles.fine}>No card needed.</p>}
    </section>
  </main>;
}
