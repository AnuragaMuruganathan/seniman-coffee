"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { reduced } from "./useActive";

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

export default function Motion() {
  useEffect(() => {
    const calm = reduced();
    const l = calm ? null : new Lenis({ lerp: 0.12, anchors: false });
    lenis = l;
    const tick = (t: number) => l?.raf(t * 1000);
    if (l) {
      l.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const go = (hash: string, jump = false) => {
      const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!el) return false;
      const y = hash === "#top" ? 0 : Math.round(el.getBoundingClientRect().top + scrollY - 71);
      if (l && !jump) l.scrollTo(y, { duration: 1.1, force: true });
      else scrollTo(0, y);
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      return true;
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      const hash = a.getAttribute("href")!;
      // let an open mobile menu release the page first
      requestAnimationFrame(() => {
        if (go(hash)) history.pushState(null, "", hash);
      });
      e.preventDefault();
    };
    // After a scroll comes to rest between two one-screen sections, finish the move in the
    // direction of travel, so a section is never left half covered by its neighbour.
    let idle = 0, prev = scrollY, rest = scrollY, touching = false;
    const settle = () => {
      if (!l || touching || l.isStopped) return;
      // a menu jump or wheel glide is still running (a slow frame can look like a stop): wait for it
      if (l.isScrolling === "smooth") {
        idle = window.setTimeout(settle, 150);
        return;
      }
      const y = scrollY, vh = innerHeight;
      const stops = [...document.querySelectorAll<HTMLElement>("#roast, .panel")].map((el) => {
        const r = el.getBoundingClientRect();
        return { y: Math.round(Math.min(r.top + y - 71, document.documentElement.scrollHeight - vh)), fits: r.height <= vh - 66, pin: el.id === "roast" };
      });
      const down = y >= rest;
      rest = y;
      const at = stops.findLastIndex((s) => s.y <= y + 2);
      const cur = stops[at], next = stops[at + 1];
      if (!next || (cur && Math.abs(cur.y - y) <= 2)) return;
      // inside the hero, the roast or a section taller than the screen you scroll freely,
      // until the next section starts to come into view
      const free = !cur || cur.pin || !cur.fits;
      const last = next.y - (vh - 71);
      if (free && y <= last + 2) return;
      const to = down ? next.y : free ? last : cur!.y;
      rest = to;
      l.scrollTo(to, { duration: 0.75 });
    };
    const moved = () => {
      if (scrollY === prev) return;
      prev = scrollY;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 150);
    };
    const hold = () => void (touching = true);
    const drop = () => {
      touching = false;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 220);
    };
    addEventListener("scroll", moved, { passive: true });
    addEventListener("touchstart", hold, { passive: true });
    addEventListener("touchend", drop, { passive: true });
    addEventListener("touchcancel", drop, { passive: true });
    // keep the same section in place when the window changes size
    let w0 = innerWidth, h0 = innerHeight;
    const resized = () => {
      if (innerWidth === w0 && Math.abs(innerHeight - h0) < 120) return;
      w0 = innerWidth;
      h0 = innerHeight;
      rest = scrollY;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 400);
    };
    addEventListener("resize", resized);

    const pop = () => (location.hash ? go(location.hash, true) : scrollTo(0, 0));
    document.addEventListener("click", click);
    addEventListener("popstate", pop);
    if (location.hash) setTimeout(() => go(location.hash, true), 350);

    const ctx = gsap.context(() => {
      if (calm) return;
      // photographs open like a blind
      gsap.utils.toArray<HTMLElement>("[data-blind]").forEach((el) => {
        gsap.fromTo(el, { "--r": 0 }, { "--r": 101, duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 88%", once: true }, onComplete: () => el.classList.add("done") });
      });
      // painted planks slide into place between rooms
      gsap.utils.toArray<HTMLElement>(".planks").forEach((el) => {
        gsap.fromTo(el.children, { xPercent: (i: number) => (i % 2 ? 100 : -100) }, { xPercent: 0, ease: "power2.out", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 100%", end: "top 45%", scrub: 0.4 } });
      });
      // things on the counter lean as you walk past
      gsap.utils.toArray<HTMLElement>("[data-lean]").forEach((el, i) => {
        gsap.fromTo(el, { rotate: i % 2 ? 5 : -5, y: 3 }, { rotate: i % 2 ? -4 : 4, y: -3, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ctx.revert();
      document.removeEventListener("click", click);
      removeEventListener("popstate", pop);
      clearTimeout(idle);
      removeEventListener("scroll", moved);
      removeEventListener("touchstart", hold);
      removeEventListener("touchend", drop);
      removeEventListener("touchcancel", drop);
      removeEventListener("resize", resized);
      gsap.ticker.remove(tick);
      l?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
