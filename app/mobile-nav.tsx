"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AccountControl from "./account-control";
import AdminBusinessLink from "./admin-business-link";
import AdminStudioLink from "./admin-studio-link";

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      const panel = document.getElementById("mobile-primary-navigation");
      const t = event.target as Node;
      if (root && !root.contains(t) && !(panel && panel.contains(t))) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return <div className={"mobile-menu" + (open ? " is-open" : "")} ref={rootRef}>
    <button
      className="mobile-menu-toggle"
      type="button"
      aria-expanded={open}
      aria-controls="mobile-primary-navigation"
      aria-label={open ? "Close menu" : "Open menu"}
      onClick={() => setOpen((value) => !value)}
    >
      <span className="mobile-menu-toggle-mark" aria-hidden="true"></span>
      {open ? <X size={20}/> : <Menu size={20}/>}
    </button>

    {/* The panel lives on <body>: once the page scrolls, the glass header gets a backdrop-filter, and a fixed panel
        inside it would be trapped in the 68 px bar (the "menu stops working after scrolling" bug, owner 2026-12-13). */}
    {open && typeof document !== "undefined" && createPortal(<>
      <button className="mobile-menu-backdrop" type="button" aria-label="Close navigation" onClick={close}/>
      <nav
        id="mobile-primary-navigation"
        className="mobile-menu-panel"
        aria-label="Mobile navigation"
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest("a") || target.closest(".auth-nav-button")) close();
        }}
      >
        <div className="mobile-menu-panel-head">
          <span>Navigation</span>
          <small>GOLIDE</small>
        </div>

        <div className="mobile-menu-section">
          <span className="mobile-menu-label">Explore</span>
          <a href="https://golidee.com/">Home</a>
          <a href="https://golidee.com/ai-tools">AI Tools</a>
          <a href="https://golidee.com/workflows">Workflows</a>
          <a href="https://golidee.com/compare">Compare</a>
          <a href="https://golidee.com/guides">Guides</a>
          <a href="https://golidee.com/free">Free 3D</a>
        </div>

        <div className="mobile-menu-section">
          <span className="mobile-menu-label">Plans and services</span>
          <a href="https://golidee.com/pricing">Pricing</a>
          <a href="https://golidee.com/services">Services</a>
          <a href="https://golidee.com/digital-products">Digital products</a>
          <a href="https://golidee.com/about">About</a>
          <a className="mobile-marketplace-link" href="https://golidee.com/pricing">
            Get Pro <ArrowUpRight size={15}/>
          </a>
          <AdminStudioLink className="mobile-studio-link">Studio</AdminStudioLink>
          <AdminBusinessLink className="mobile-studio-link">Business: leads and orders</AdminBusinessLink>
        </div>

        <div className="mobile-menu-section mobile-account-section">
          <span className="mobile-menu-label">Account</span>
          <AccountControl/>
        </div>
      </nav>
    </>, document.body)}
  </div>;
}
