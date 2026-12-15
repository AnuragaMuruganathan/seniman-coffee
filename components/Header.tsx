"use client";
import { useEffect, useRef, useState } from "react";
import { nav, shop } from "@/lib/content";
import { getLenis } from "./Motion";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState("");
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const els = nav.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setCur("#" + e.target.id);
      else setCur((c) => (c === "#" + e.target.id ? "" : c));
    }), { rootMargin: "-45% 0px -54% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.documentElement.classList.add("locked");
    const main = document.querySelector("main");
    main?.setAttribute("inert", "");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const mq = matchMedia("(min-width:1100px)");
    const close = () => setOpen(false);
    addEventListener("keydown", key);
    mq.addEventListener("change", close);
    return () => {
      getLenis()?.start();
      document.documentElement.classList.remove("locked");
      main?.removeAttribute("inert");
      removeEventListener("keydown", key);
      mq.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className="top">
      <a className="skip" href="#main">Skip to content</a>
      <div className="top-in">
        <a className="logo" translate="no" href="#top" aria-label="Seniman Coffee, back to top" onClick={() => setOpen(false)}>
          <img src="/img/logo.png" width={221} height={182} alt="" />
        </a>
        <nav className="links" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} aria-current={cur === n.href ? "location" : undefined}>{n.label}</a>
          ))}
        </nav>
        <a className="btn small" href={shop.world} target="_blank" rel="noopener">Shop coffee</a>
        <button ref={btn} type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <i /><i /><i />
        </button>
      </div>
      <nav id="menu" className={`menu${open ? " open" : ""}`} aria-label="Mobile" inert={!open}>
        {[...nav, { href: "#cold-drip", label: "Cold drip" }, { href: "#contact", label: "Contact" }].map((n) => (
          <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>
        ))}
      </nav>
    </header>
  );
}
